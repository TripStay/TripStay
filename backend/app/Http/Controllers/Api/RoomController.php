<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Room;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class RoomController extends Controller
{
    public function index(Request $request)
    {
        $query = Room::with('hotel');

        if ($request->filled('hotel_id')) {
            $query->where('hotel_id', $request->hotel_id);
        }

        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('capacity')) {
            $query->where('capacity', '>=', (int) $request->capacity);
        }

        if ($request->filled('min_price')) {
            $query->where('base_price', '>=', (float) $request->min_price);
        }

        if ($request->filled('max_price')) {
            $query->where('base_price', '<=', (float) $request->max_price);
        }

        if ($request->filled('check_in') && $request->filled('check_out')) {
            $checkIn = $request->check_in;
            $checkOut = $request->check_out;

            $query->where('status', 'available')
                ->whereDoesntHave('bookings', function ($q) use ($checkIn, $checkOut) {
                    $q->whereIn('status', ['pending', 'paid', 'confirmed', 'checked_in'])
                      ->where('check_in', '<', $checkOut)
                      ->where('check_out', '>', $checkIn);
                });
        }

        $rooms = $query->orderBy('base_price', 'asc')->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar kamar berhasil diambil.',
            'data'    => $rooms,
        ], 200);
    }

    public function show($id)
    {
        $room = Room::with('hotel')->find($id);

        if (!$room) {
            return response()->json([
                'success' => false,
                'message' => 'Kamar tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data'    => $room,
        ], 200);
    }

    public function checkAvailability(Request $request, $id)
    {
        $room = Room::with('hotel')->find($id);

        if (!$room) {
            return response()->json([
                'success' => false,
                'message' => 'Kamar tidak ditemukan.',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'check_in'  => 'required|date|after_or_equal:today',
            'check_out' => 'required|date|after:check_in',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi tanggal gagal.',
                'errors'  => $validator->errors(),
            ], 422);
        }

        $available = $room->isAvailableForDates($request->check_in, $request->check_out);
        $totalNights = Carbon::parse($request->check_in)->diffInDays(Carbon::parse($request->check_out));

        return response()->json([
            'success' => true,
            'data'    => [
                'room_id'         => $room->id,
                'available'       => $available,
                'check_in'        => $request->check_in,
                'check_out'       => $request->check_out,
                'total_nights'    => $totalNights,
                'price_per_night' => (float) $room->base_price,
                'estimated_total' => $totalNights * (float) $room->base_price,
            ],
        ], 200);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'hotel_id'    => 'required|integer|exists:hotels,id',
            'room_number' => 'required|string|max:30',
            'name'        => 'required|string|max:255',
            'type'        => 'required|string|max:50',
            'description' => 'nullable|string',
            'capacity'    => 'required|integer|min:1',
            'base_price'  => 'required|numeric|min:0',
            'status'      => 'nullable|in:available,maintenance,unavailable',
            'image_url'   => 'nullable|url|max:255',
            'facilities'  => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi data kamar gagal.',
                'errors'  => $validator->errors(),
            ], 422);
        }

        $room = Room::create($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Kamar berhasil ditambahkan.',
            'data'    => $room->load('hotel'),
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $room = Room::find($id);

        if (!$room) {
            return response()->json([
                'success' => false,
                'message' => 'Kamar tidak ditemukan.',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'hotel_id'    => 'sometimes|required|integer|exists:hotels,id',
            'room_number' => 'sometimes|required|string|max:30',
            'name'        => 'sometimes|required|string|max:255',
            'type'        => 'sometimes|required|string|max:50',
            'description' => 'nullable|string',
            'capacity'    => 'sometimes|required|integer|min:1',
            'base_price'  => 'sometimes|required|numeric|min:0',
            'status'      => 'nullable|in:available,maintenance,unavailable',
            'image_url'   => 'nullable|url|max:255',
            'facilities'  => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi update kamar gagal.',
                'errors'  => $validator->errors(),
            ], 422);
        }

        $room->update($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Data kamar berhasil diperbarui.',
            'data'    => $room->load('hotel'),
        ], 200);
    }

    public function destroy($id)
    {
        $room = Room::find($id);

        if (!$room) {
            return response()->json([
                'success' => false,
                'message' => 'Kamar tidak ditemukan.',
            ], 404);
        }

        $room->delete();

        return response()->json([
            'success' => true,
            'message' => 'Kamar berhasil dihapus.',
        ], 200);
    }
}
