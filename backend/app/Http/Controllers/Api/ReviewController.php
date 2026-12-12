<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Review;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ReviewController extends Controller
{
    public function index(Request $request)
    {
        $query = Review::with(['customer', 'hotel']);

        if ($request->filled('hotel_id')) {
            $query->where('hotel_id', $request->hotel_id);
        }

        $reviews = $query->orderBy('id', 'desc')->get();

        return response()->json([
            'success' => true,
            'message' => 'Data ulasan berhasil diambil',
            'data' => $reviews,
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'booking_id' => 'required|integer|exists:bookings,id|unique:reviews,booking_id',
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Input ulasan tidak valid',
                'errors' => $validator->errors(),
            ], 422);
        }

        $booking = Booking::with('room.hotel')->find($request->booking_id);
        $user = $request->user();

        // pastikan user cuma bisa review booking miliknya sendiri
        if (!$user->isAdmin() && (!$user->customer || (int) $booking->customer_id !== (int) $user->customer->id)) {
            return response()->json([
                'success' => false,
                'message' => 'Hanya bisa memberi ulasan untuk booking sendiri',
            ], 403);
        }

        if (!in_array($booking->status, ['paid', 'confirmed', 'checked_in', 'completed'], true)) {
            return response()->json([
                'success' => false,
                'message' => 'Booking belum dibayar atau belum selesai',
            ], 422);
        }

        $review = Review::create([
            'booking_id' => $booking->id,
            'customer_id' => $booking->customer_id,
            'hotel_id' => $booking->room->hotel_id,
            'rating' => $request->rating,
            'comment' => $request->comment,
        ]);

        // hitung ulang rata-rata rating hotel
        if ($booking->room && $booking->room->hotel) {
            $booking->room->hotel->refreshRating();
        }

        return response()->json([
            'success' => true,
            'message' => 'Ulasan berhasil disimpan',
            'data' => $review->load(['customer', 'hotel']),
        ], 201);
    }

    public function destroy(Request $request, $id)
    {
        $review = Review::with('hotel')->find($id);

        if (!$review) {
            return response()->json([
                'success' => false,
                'message' => 'Ulasan tidak ditemukan',
            ], 404);
        }

        $user = $request->user();
        if (!$user->isAdmin() && (!$user->customer || (int) $review->customer_id !== (int) $user->customer->id)) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak punya izin menghapus ulasan ini',
            ], 403);
        }

        $hotel = $review->hotel;
        $review->delete();

        if ($hotel) {
            $hotel->refreshRating();
        }

        return response()->json([
            'success' => true,
            'message' => 'Ulasan berhasil dihapus',
        ]);
    }
}