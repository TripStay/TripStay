<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Room;
use App\Models\Voucher;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class BookingController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Booking::with(['customer', 'room.hotel', 'voucher', 'payment']);

        // kalau bukan admin, cuma bisa lihat booking miliknya sendiri
        if (!$user->isAdmin()) {
            if (!$user->customer) {
                return response()->json([
                    'success' => true,
                    'message' => 'Belum ada data booking',
                    'data' => [],
                ]);
            }
            $query->where('customer_id', $user->customer->id);
        } else {
            if ($request->filled('customer_id')) {
                $query->where('customer_id', $request->customer_id);
            }
            if ($request->filled('room_id')) {
                $query->where('room_id', $request->room_id);
            }
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $bookings = $query->orderBy('id', 'desc')->get();

        return response()->json([
            'success' => true,
            'message' => 'Data booking berhasil diambil',
            'data' => $bookings,
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'customer_id' => 'nullable|integer|exists:customers,id',
            'room_id' => 'required|integer|exists:rooms,id',
            'voucher_id' => 'nullable|integer|exists:vouchers,id',
            'voucher_code' => 'nullable|string|max:50',
            'check_in' => 'required|date|after_or_equal:today',
            'check_out' => 'required|date|after:check_in',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Input booking tidak valid',
                'errors' => $validator->errors(),
            ], 422);
        }

        // tentukan customer_id (admin bisa pilih, user biasa pakai akun sendiri)
        if ($user->isAdmin()) {
            $customerId = $request->customer_id ?? optional($user->customer)->id;
            if (!$customerId) {
                return response()->json([
                    'success' => false,
                    'message' => 'customer_id wajib diisi',
                ], 422);
            }
        } else {
            if (!$user->customer) {
                return response()->json([
                    'success' => false,
                    'message' => 'Data profil customer belum lengkap',
                ], 422);
            }
            $customerId = $user->customer->id;
        }

        $room = Room::find($request->room_id);

        if ($room->status !== 'available') {
            return response()->json([
                'success' => false,
                'message' => 'Kamar sedang tidak tersedia',
            ], 409);
        }

        // cek tanggal bentrok
        if (!$room->isAvailableForDates($request->check_in, $request->check_out)) {
            return response()->json([
                'success' => false,
                'message' => 'Kamar sudah dibooking di tanggal tersebut',
            ], 409);
        }

        $checkIn = Carbon::parse($request->check_in);
        $checkOut = Carbon::parse($request->check_out);
        $totalNights = $checkIn->diffInDays($checkOut);
        $subtotal = $totalNights * (float) $room->base_price;

        // cek voucher kalau user pakai kode promo
        $voucher = null;
        if ($request->filled('voucher_id')) {
            $voucher = Voucher::find($request->voucher_id);
        } elseif ($request->filled('voucher_code')) {
            $voucher = Voucher::where('code', strtoupper(trim($request->voucher_code)))->first();
            if (!$voucher) {
                return response()->json([
                    'success' => false,
                    'message' => 'Kode voucher tidak ditemukan',
                ], 404);
            }
        }

        $discountAmount = 0;
        if ($voucher) {
            $voucherError = $voucher->validateUsage($subtotal);
            if ($voucherError) {
                return response()->json([
                    'success' => false,
                    'message' => $voucherError,
                ], 422);
            }
            $discountAmount = $voucher->calculateDiscount($subtotal);
        }

        $totalPrice = max(0, $subtotal - $discountAmount);

        DB::beginTransaction();
        try {
            $booking = Booking::create([
                'customer_id' => $customerId,
                'room_id' => $room->id,
                'voucher_id' => $voucher ? $voucher->id : null,
                'booking_code' => $this->generateBookingCode(),
                'check_in' => $request->check_in,
                'check_out' => $request->check_out,
                'discount_amount' => $discountAmount,
                'total_price' => $totalPrice,
                'status' => 'pending',
            ]);

            if ($voucher) {
                $voucher->increment('used_count');
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Booking berhasil dibuat, silakan lanjut pembayaran',
                'data' => $booking->load(['customer', 'room.hotel', 'voucher']),
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat booking',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function show(Request $request, $id)
    {
        $booking = Booking::with(['customer', 'room.hotel', 'voucher', 'payment', 'review'])->find($id);

        if (!$booking) {
            return response()->json([
                'success' => false,
                'message' => 'Data booking tidak ditemukan',
            ], 404);
        }

        $user = $request->user();
        if (!$user->isAdmin() && (!$user->customer || (int) $booking->customer_id !== (int) $user->customer->id)) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak punya akses ke booking ini',
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data' => $booking,
        ]);
    }

    public function cancel(Request $request, $id)
    {
        $booking = Booking::with(['voucher', 'payment'])->find($id);

        if (!$booking) {
            return response()->json([
                'success' => false,
                'message' => 'Data booking tidak ditemukan',
            ], 404);
        }

        $user = $request->user();
        if (!$user->isAdmin() && (!$user->customer || (int) $booking->customer_id !== (int) $user->customer->id)) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak punya izin membatalkan booking ini',
            ], 403);
        }

        if (!in_array($booking->status, ['pending', 'paid', 'confirmed'], true)) {
            return response()->json([
                'success' => false,
                'message' => "Booking dengan status {$booking->status} tidak bisa dibatalkan",
            ], 400);
        }

        DB::beginTransaction();
        try {
            $booking->update(['status' => 'cancelled']);

            // kalau sudah bayar, ubah status payment jadi refunded
            if ($booking->payment && $booking->payment->status === 'paid') {
                $booking->payment->update(['status' => 'refunded']);
            }

            if ($booking->voucher && $booking->voucher->used_count > 0) {
                $booking->voucher->decrement('used_count');
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Booking berhasil dibatalkan',
                'data' => $booking->fresh(['customer', 'room.hotel', 'voucher', 'payment']),
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Gagal membatalkan booking',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function updateStatus(Request $request, $id)
    {
        $booking = Booking::find($id);

        if (!$booking) {
            return response()->json([
                'success' => false,
                'message' => 'Data booking tidak ditemukan',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:pending,paid,confirmed,checked_in,completed,cancelled',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Status tidak valid',
                'errors' => $validator->errors(),
            ], 422);
        }

        $booking->update(['status' => $request->status]);

        return response()->json([
            'success' => true,
            'message' => 'Status booking berhasil diubah',
            'data' => $booking->load(['customer', 'room.hotel', 'payment']),
        ]);
    }

    private function generateBookingCode()
    {
        do {
            $code = 'TRP-' . now()->format('Ymd') . '-' . strtoupper(Str::random(6));
        } while (Booking::where('booking_code', $code)->exists());

        return $code;
    }
}