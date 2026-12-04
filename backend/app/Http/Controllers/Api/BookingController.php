<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class BookingController extends Controller
{
    // 1. Melihat semua daftar booking (GET /api/v1/bookings)
    public function index()
    {
        $bookings = Booking::latest()->get();
        return response()->json([
            'success' => true,
            'message' => 'Daftar seluruh transaksi booking',
            'data'    => $bookings
        ], 200);
    }

    // 2. Membuat booking baru + Cek Tanggal Bentrok (POST /api/v1/bookings)
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'customer_id' => 'required|integer',
            'room_id'     => 'required|integer',
            'check_in'    => 'required|date|after_or_equal:today',
            'check_out'   => 'required|date|after:check_in',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi data gagal',
                'errors'  => $validator->errors()
            ], 422);
        }

        // Cek apakah kamar sudah dibooking pada tanggal yang beririsan
        $isBooked = Booking::where('room_id', $request->room_id)
            ->whereIn('status', ['paid', 'confirmed', 'checked_in'])
            ->where(function ($query) use ($request) {
                $query->where('check_in', '<', $request->check_out)
                      ->where('check_out', '>', $request->check_in);
            })
            ->exists();

        if ($isBooked) {
            return response()->json([
                'success' => false,
                'message' => 'Maaf, kamar sudah dibooking pada tanggal tersebut.'
            ], 409);
        }

        $checkIn = Carbon::parse($request->check_in);
        $checkOut = Carbon::parse($request->check_out);
        $totalNights = $checkIn->diffInDays($checkOut);

        $pricePerNight = $request->price_per_night ?? 500000;
        $totalPrice = $totalNights * $pricePerNight;
        $bookingCode = 'TS-' . date('Ymd') . '-' . strtoupper(Str::random(4));

        $booking = Booking::create([
            'customer_id'  => $request->customer_id,
            'room_id'      => $request->room_id,
            'voucher_id'   => $request->voucher_id ?? null,
            'booking_code' => $bookingCode,
            'check_in'     => $request->check_in,
            'check_out'    => $request->check_out,
            'total_price'  => $totalPrice,
            'status'       => 'pending',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Reservasi berhasil dibuat. Silakan selesaikan pembayaran.',
            'data'    => $booking
        ], 201);
    }

    // 3. Detail E-Voucher berdasarkan Kode Booking (GET /api/v1/bookings/{code})
    public function show($code)
    {
        $booking = Booking::where('booking_code', $code)->first();

        if (!$booking) {
            return response()->json([
                'success' => false,
                'message' => 'Kode booking tidak ditemukan.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data'    => $booking
        ], 200);
    }
}