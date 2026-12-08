<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class BookingController extends Controller
{
    // 1. Tampilkan semua booking (GET /api/v1/bookings)
    public function index()
    {
        $bookings = Booking::orderBy('id', 'desc')->get();
        return response()->json([
            'success' => true,
            'message' => 'Daftar seluruh transaksi booking',
            'data'    => $bookings
        ], 200);
    }

    // 2. Buat booking baru + Ambil Harga Asli dari tabel rooms (POST /api/v1/bookings)
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'customer_id' => 'required|integer|exists:customers,id',
            'room_id'     => 'required|integer|exists:rooms,id',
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

        // Cek Anti-Collision (bentrok tanggal)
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

        // Ambil harga asli kamar dari tabel `rooms` buatan DBA
        $room = DB::table('rooms')->where('id', $request->room_id)->first();
        $checkIn = Carbon::parse($request->check_in);
        $checkOut = Carbon::parse($request->check_out);
        $totalNights = $checkIn->diffInDays($checkOut);

        $totalPrice = $totalNights * $room->base_price;

        $booking = Booking::create([
            'customer_id' => $request->customer_id,
            'room_id'     => $request->room_id,
            'voucher_id'  => $request->voucher_id ?? null,
            'check_in'    => $request->check_in,
            'check_out'   => $request->check_out,
            'total_price' => $totalPrice,
            'status'      => 'pending',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Reservasi berhasil dibuat. Silakan selesaikan pembayaran.',
            'data'    => $booking
        ], 201);
    }

    // 3. Detail Booking berdasarkan ID (GET /api/v1/bookings/{id})
    public function show($id)
    {
        $booking = Booking::find($id);

        if (!$booking) {
            return response()->json([
                'success' => false,
                'message' => 'Data booking tidak ditemukan.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data'    => $booking
        ], 200);
    }
}