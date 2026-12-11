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

class BookingController extends Controller
{
<<<<<<< Updated upstream
    // 1. Tampilkan semua booking (GET /api/v1/bookings)
    public function index()
    {
        $bookings = Booking::orderBy('id', 'desc')->get();
=======
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Booking::with(['customer', 'room.hotel', 'voucher', 'payment']);

        if (!$user->isAdmin()) {
            if (!$user->customer) {
                return response()->json([
                    'success' => true,
                    'message' => 'Daftar transaksi booking.',
                    'data'    => [],
                ], 200);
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

>>>>>>> Stashed changes
        return response()->json([
            'success' => true,
            'message' => 'Daftar transaksi booking berhasil diambil.',
            'data'    => $bookings,
        ], 200);
    }

<<<<<<< Updated upstream
    // 2. Buat booking baru + Ambil Harga Asli dari tabel rooms (POST /api/v1/bookings)
=======
>>>>>>> Stashed changes
    public function store(Request $request)
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
<<<<<<< Updated upstream
            'customer_id' => 'required|integer|exists:customers,id',
            'room_id'     => 'required|integer|exists:rooms,id',
            'check_in'    => 'required|date|after_or_equal:today',
            'check_out'   => 'required|date|after:check_in',
=======
            'customer_id'  => 'nullable|integer|exists:customers,id',
            'room_id'      => 'required|integer|exists:rooms,id',
            'voucher_id'   => 'nullable|integer|exists:vouchers,id',
            'voucher_code' => 'nullable|string|max:50',
            'check_in'     => 'required|date|after_or_equal:today',
            'check_out'    => 'required|date|after:check_in',
>>>>>>> Stashed changes
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi data gagal.',
                'errors'  => $validator->errors(),
            ], 422);
        }

<<<<<<< Updated upstream
        // Cek Anti-Collision (bentrok tanggal)
        $isBooked = Booking::where('room_id', $request->room_id)
            ->whereIn('status', ['paid', 'confirmed', 'checked_in'])
            ->where(function ($query) use ($request) {
                $query->where('check_in', '<', $request->check_out)
                      ->where('check_out', '>', $request->check_in);
            })
            ->exists();
=======
        if ($user->isAdmin()) {
            $customerId = $request->customer_id ?? optional($user->customer)->id;
            if (!$customerId) {
                return response()->json([
                    'success' => false,
                    'message' => 'customer_id wajib diisi untuk admin.',
                ], 422);
            }
        } else {
            if (!$user->customer) {
                return response()->json([
                    'success' => false,
                    'message' => 'Profil customer belum tersedia untuk akun ini.',
                ], 422);
            }
            $customerId = $user->customer->id;
        }
>>>>>>> Stashed changes

        $room = Room::find($request->room_id);

        if ($room->status !== 'available') {
            return response()->json([
                'success' => false,
                'message' => 'Maaf, kamar sedang tidak tersedia.',
            ], 409);
        }

        if (!$room->isAvailableForDates($request->check_in, $request->check_out)) {
            return response()->json([
                'success' => false,
                'message' => 'Maaf, kamar sudah dibooking pada tanggal tersebut.',
            ], 409);
        }

        // Ambil harga asli kamar dari tabel `rooms` buatan DBA
        $room = DB::table('rooms')->where('id', $request->room_id)->first();
        $checkIn = Carbon::parse($request->check_in);
        $checkOut = Carbon::parse($request->check_out);
        $totalNights = $checkIn->diffInDays($checkOut);
        $subtotal = $totalNights * (float) $room->base_price;

<<<<<<< Updated upstream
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
=======
        $voucher = null;
        if ($request->filled('voucher_id')) {
            $voucher = Voucher::find($request->voucher_id);
        } elseif ($request->filled('voucher_code')) {
            $voucher = Voucher::where('code', strtoupper(trim($request->voucher_code)))->first();
            if (!$voucher) {
                return response()->json([
                    'success' => false,
                    'message' => 'Kode voucher tidak ditemukan.',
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
>>>>>>> Stashed changes

        $totalPrice = max(0, $subtotal - $discountAmount);

        try {
            DB::beginTransaction();

            $bookingCode = $this->generateBookingCode();

            $booking = Booking::create([
                'customer_id'     => $customerId,
                'room_id'         => $room->id,
                'voucher_id'      => $voucher ? $voucher->id : null,
                'booking_code'    => $bookingCode,
                'check_in'        => $request->check_in,
                'check_out'       => $request->check_out,
                'discount_amount' => $discountAmount,
                'total_price'     => $totalPrice,
                'status'          => 'pending',
            ]);

            if ($voucher) {
                $voucher->increment('used_count');
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Reservasi berhasil dibuat. Silakan selesaikan pembayaran.',
                'data'    => $booking->load(['customer', 'room.hotel', 'voucher']),
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat reservasi.',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

<<<<<<< Updated upstream
    // 3. Detail Booking berdasarkan ID (GET /api/v1/bookings/{id})
    public function show($id)
    {
        $booking = Booking::find($id);
=======
    public function show(Request $request, $id)
    {
        $booking = Booking::with(['customer', 'room.hotel', 'voucher', 'payment', 'review'])->find($id);
>>>>>>> Stashed changes

        if (!$booking) {
            return response()->json([
                'success' => false,
<<<<<<< Updated upstream
                'message' => 'Data booking tidak ditemukan.'
=======
                'message' => 'Data booking tidak ditemukan.',
>>>>>>> Stashed changes
            ], 404);
        }

        $user = $request->user();
        if (!$user->isAdmin() && (!$user->customer || (int) $booking->customer_id !== (int) $user->customer->id)) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki akses ke booking ini.',
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data'    => $booking,
        ], 200);
    }

    public function cancel(Request $request, $id)
    {
        $booking = Booking::with(['voucher', 'payment'])->find($id);

        if (!$booking) {
            return response()->json([
                'success' => false,
                'message' => 'Data booking tidak ditemukan.',
            ], 404);
        }

        $user = $request->user();
        if (!$user->isAdmin() && (!$user->customer || (int) $booking->customer_id !== (int) $user->customer->id)) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki izin membatalkan booking ini.',
            ], 403);
        }

        if (!in_array($booking->status, ['pending', 'paid', 'confirmed'], true)) {
            return response()->json([
                'success' => false,
                'message' => "Booking dengan status {$booking->status} tidak dapat dibatalkan.",
            ], 400);
        }

        try {
            DB::beginTransaction();

            $booking->update(['status' => 'cancelled']);

            if ($booking->payment && $booking->payment->status === 'paid') {
                $booking->payment->update(['status' => 'refunded']);
            }

            if ($booking->voucher && $booking->voucher->used_count > 0) {
                $booking->voucher->decrement('used_count');
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Booking berhasil dibatalkan.',
                'data'    => $booking->fresh(['customer', 'room.hotel', 'voucher', 'payment']),
            ], 200);
        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'success' => false,
                'message' => 'Gagal membatalkan booking.',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    public function updateStatus(Request $request, $id)
    {
        $booking = Booking::find($id);

        if (!$booking) {
            return response()->json([
                'success' => false,
                'message' => 'Data booking tidak ditemukan.',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:pending,paid,confirmed,checked_in,completed,cancelled',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Status booking tidak valid.',
                'errors'  => $validator->errors(),
            ], 422);
        }

        $booking->update(['status' => $request->status]);

        return response()->json([
            'success' => true,
            'message' => 'Status booking berhasil diperbarui.',
            'data'    => $booking->load(['customer', 'room.hotel', 'payment']),
        ], 200);
    }

    private function generateBookingCode(): string
    {
        do {
            $code = 'TRP-' . now()->format('Ymd') . '-' . strtoupper(Str::random(6));
        } while (Booking::where('booking_code', $code)->exists());

        return $code;
    }
}
