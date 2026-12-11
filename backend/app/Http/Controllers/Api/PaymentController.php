<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class PaymentController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Payment::with('booking.room.hotel');

        // selain admin, hanya ambil riwayat pembayaran milik sendiri
        if (!$user->isAdmin()) {
            if (!$user->customer) {
                return response()->json([
                    'success' => true,
                    'message' => 'Belum ada riwayat pembayaran',
                    'data' => [],
                ]);
            }

            $customerId = $user->customer->id;
            $query->whereHas('booking', function ($q) use ($customerId) {
                $q->where('customer_id', $customerId);
            });
        }

        $payments = $query->orderBy('id', 'desc')->get();

        return response()->json([
            'success' => true,
            'message' => 'Data pembayaran berhasil diambil',
            'data' => $payments,
        ]);
    }

    public function pay(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'booking_id' => 'required|integer|exists:bookings,id',
            'method' => 'required|string|max:50',
            'amount' => 'required|numeric|min:1',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Input pembayaran tidak valid',
                'errors' => $validator->errors(),
            ], 422);
        }

        $booking = Booking::find($request->booking_id);
        $user = $request->user();

        if (!$user->isAdmin() && (!$user->customer || (int) $booking->customer_id !== (int) $user->customer->id)) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak punya izin untuk membayar booking ini',
            ], 403);
        }

        if ($booking->status !== 'pending') {
            return response()->json([
                'success' => false,
                'message' => "Booking tidak bisa dibayar karena statusnya {$booking->status}",
            ], 400);
        }

        if ((float) $request->amount < (float) $booking->total_price) {
            return response()->json([
                'success' => false,
                'message' => 'Nominal kurang, total tagihan Rp ' . number_format($booking->total_price, 0, ',', '.'),
            ], 422);
        }

        DB::beginTransaction();
        try {
            // catat pembayaran baru
            $payment = Payment::create([
                'booking_id' => $booking->id,
                'amount' => $request->amount,
                'method' => $request->method,
                'status' => 'paid',
                'pay_date' => now(),
            ]);

            // update status booking jadi paid
            $booking->update([
                'status' => 'paid',
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Pembayaran berhasil, status booking sekarang paid',
                'data' => [
                    'payment' => $payment,
                    'booking' => $booking->fresh(['customer', 'room.hotel', 'voucher']),
                ],
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Gagal memproses pembayaran',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function showByBooking(Request $request, $bookingId)
    {
        $payment = Payment::with('booking')->where('booking_id', $bookingId)->first();

        if (!$payment) {
            return response()->json([
                'success' => false,
                'message' => 'Data pembayaran tidak ditemukan',
            ], 404);
        }

        $user = $request->user();
        if (!$user->isAdmin() && (!$user->customer || (int) $payment->booking->customer_id !== (int) $user->customer->id)) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak punya akses ke data pembayaran ini',
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data' => $payment,
        ]);
    }
}