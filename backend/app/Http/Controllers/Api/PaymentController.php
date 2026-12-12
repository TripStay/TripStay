<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use App\Services\MidtransService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Throwable;

class PaymentController extends Controller
{
    public function __construct(private MidtransService $midtrans)
    {
    }

    public function index(Request $request)
    {
        $user = $request->user();
        $query = Payment::with(['booking.room.hotel', 'booking.wisata']);

        if (!$user->isAdmin()) {
            if (!$user->customer) {
                return response()->json([
                    'success' => true,
                    'message' => 'Belum ada riwayat pembayaran.',
                    'data' => [],
                ]);
            }
            $customerId = $user->customer->id;
            $query->whereHas('booking', fn ($q) => $q->where('customer_id', $customerId));
        }

        return response()->json([
            'success' => true,
            'message' => 'Data pembayaran berhasil diambil.',
            'data' => $query->orderByDesc('id')->get(),
        ]);
    }

    public function showByBooking(Request $request, int $bookingId)
    {
        $booking = Booking::with('payments')->findOrFail($bookingId);
        $user = $request->user();

        if (!$user->isAdmin() && (int) $booking->customer_id !== (int) $user->customer?->id) {
            return response()->json([
                'success' => false,
                'message' => 'Akses ditolak.',
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data' => $booking->payments()->latest('id')->first(),
        ]);
    }

    public function createSnap(Request $request)
    {
        $data = $request->validate([
            'booking_id' => 'required|integer|exists:bookings,id',
            'method' => 'nullable|string|max:50',
        ]);

        $user = $request->user();
        $booking = Booking::with(['customer.user', 'room.hotel', 'wisata'])->findOrFail((int) $data['booking_id']);

        if (!$user->isAdmin() && (int) $booking->customer_id !== (int) $user->customer?->id) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki akses untuk membayar reservasi ini.',
            ], 403);
        }

        if ($booking->status === 'cancelled') {
            return response()->json([
                'success' => false,
                'message' => 'Reservasi yang dibatalkan tidak dapat dibayar.',
            ], 422);
        }

        if (in_array($booking->status, ['paid', 'confirmed', 'checked_in', 'completed'], true)) {
            $existingPaid = $booking->payments()->where('status', 'paid')->latest('id')->first();
            return response()->json([
                'success' => true,
                'message' => 'Reservasi ini sudah lunas.',
                'data' => [
                    'already_paid' => true,
                    'payment' => $existingPaid,
                    'booking' => $booking,
                ],
            ]);
        }

        // Persist pending attempt before calling Midtrans so failures remain traceable.
        $payment = DB::transaction(function () use ($booking, $data) {
            $suffix = Str::upper(Str::random(4));
            $orderId = 'TS-' . $booking->id . '-' . now()->format('His') . '-' . $suffix;

            return Payment::create([
                'booking_id' => $booking->id,
                'midtrans_order_id' => $orderId,
                'payment_ref' => 'PAY-' . $orderId,
                'amount' => (float) $booking->total_price,
                'method' => $data['method'] ?? 'Midtrans Snap',
                'status' => 'pending',
                'transaction_status' => 'pending',
            ]);
        });

        $itemName = $booking->item_type === 'wisata'
            ? ($booking->wisata?->name ?? 'Paket Wisata TripStay')
            : ($booking->room?->hotel?->name ?? 'Reservasi Villa TripStay');

        $customerInfo = [
            'name' => $booking->customer?->full_name ?? $user->name,
            'email' => $booking->customer?->user?->email ?? $user->email,
            'phone' => $booking->customer?->user?->phone ?? $user->phone,
        ];

        try {
            $snap = $this->midtrans->createSnapTransaction($booking, $payment, $customerInfo, $itemName);
            $payment->update(['snap_token' => $snap['token']]);
        } catch (Throwable $e) {
            $payment->update([
                'status' => 'failed',
                'transaction_status' => 'deny',
            ]);

            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 502);
        }

        return response()->json([
            'success' => true,
            'message' => 'Transaksi pembayaran Midtrans berhasil dibuat.',
            'data' => [
                'snap_token' => $snap['token'],
                'redirect_url' => $snap['redirect_url'],
                'midtrans_order_id' => $payment->midtrans_order_id,
                'payment' => $payment->fresh(),
                'booking' => $booking->fresh(['room.hotel.photos', 'wisata']),
            ],
        ], 201);
    }

    public function notification(Request $request)
    {
        $payload = $request->all();

        if (!$this->midtrans->verifySignature($payload)) {
            return response()->json([
                'success' => false,
                'message' => 'Signature webhook Midtrans tidak valid.',
            ], 403);
        }

        $orderId = (string) ($payload['order_id'] ?? '');
        $payment = Payment::where('midtrans_order_id', $orderId)->first();

        if (!$payment) {
            return response()->json([
                'success' => false,
                'message' => 'Transaksi pembayaran tidak ditemukan.',
            ], 404);
        }

        $updated = $this->midtrans->syncPaymentFromMidtransData($payment, $payload);

        return response()->json([
            'success' => true,
            'message' => 'Notifikasi pembayaran diterima dan diproses.',
            'data' => [
                'midtrans_order_id' => $updated->midtrans_order_id,
                'payment_status' => $updated->status,
                'transaction_status' => $updated->transaction_status,
                'booking_status' => $updated->booking?->status,
            ],
        ]);
    }

    public function syncStatus(Request $request, string $idOrOrderId)
    {
        $user = $request->user();

        $payment = Payment::with(['booking.room.hotel.photos', 'booking.wisata', 'booking.customer.user'])
            ->where('midtrans_order_id', $idOrOrderId)
            ->first();

        if (!$payment) {
            $booking = Booking::where(function ($q) use ($idOrOrderId) {
                if (is_numeric($idOrOrderId)) {
                    $q->where('id', (int) $idOrOrderId);
                } else {
                    $q->where('booking_code', $idOrOrderId);
                }
            })->first();

            if ($booking) {
                $payment = $booking->payments()
                    ->with(['booking.room.hotel.photos', 'booking.wisata', 'booking.customer.user'])
                    ->latest('id')
                    ->first();
            }
        }

        if (!$payment || !$payment->booking) {
            return response()->json([
                'success' => false,
                'message' => 'Data pembayaran tidak ditemukan.',
            ], 404);
        }

        if (!$user->isAdmin() && (int) $payment->booking->customer_id !== (int) $user->customer?->id) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki akses ke transaksi ini.',
            ], 403);
        }

        if ($payment->midtrans_order_id && $payment->status === 'pending') {
            try {
                $statusData = $this->midtrans->getTransactionStatus($payment->midtrans_order_id);
                if (!empty($statusData['transaction_status'])) {
                    $payment = $this->midtrans->syncPaymentFromMidtransData($payment, $statusData);
                    $payment->load(['booking.room.hotel.photos', 'booking.wisata', 'booking.customer.user']);
                }
            } catch (Throwable $e) {
                // Keep local pending status when Midtrans returns 404 before customer selects a method.
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Status pembayaran berhasil disinkronkan.',
            'data' => [
                'payment' => $payment,
                'booking' => $payment->booking,
            ],
        ]);
    }
}
