<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Hotel;
use App\Models\Partner;
use App\Models\Room;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    public function dashboard()
    {
        return response()->json([
            'success' => true,
            'message' => 'Ringkasan dashboard admin.',
            'data' => [
                'total_users' => User::count(),
                'total_partners' => Partner::count(),
                'pending_partners' => Partner::where('verify_status', 'pending')->count(),
                'total_hotels' => Hotel::count(),
                'pending_hotels' => Hotel::where('status', 'pending')->count(),
                'total_rooms' => Room::count(),
                'total_bookings' => Booking::count(),
            ],
        ]);
    }

    public function users()
    {
        $users = User::with(['role', 'customer', 'partner'])
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar pengguna.',
            'data' => $users,
        ]);
    }

    public function toggleUserStatus(int $id)
    {
        $user = User::findOrFail($id);
        $user->status = $user->status === 'active' ? 'suspended' : 'active';
        $user->save();

        return response()->json([
            'success' => true,
            'message' => 'Status user diperbarui.',
            'data' => $user,
        ]);
    }

    public function partners(Request $request)
    {
        $query = Partner::with('user')->latest();

        if ($request->filled('verify_status')) {
            $query->where('verify_status', $request->query('verify_status'));
        }

        return response()->json([
            'success' => true,
            'message' => 'Daftar mitra.',
            'data' => $query->get(),
        ]);
    }

    public function verifyPartner(Request $request, int $id)
    {
        $data = $request->validate([
            'verify_status' => 'required|in:verified,rejected',
        ]);

        $partner = Partner::findOrFail($id);
        $partner->update([
            'verify_status' => $data['verify_status'],
            'verified_by_admin_id' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Status mitra diperbarui.',
            'data' => $partner,
        ]);
    }

    public function hotels(Request $request)
    {
        $query = Hotel::with(['partner', 'rooms'])->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        return response()->json([
            'success' => true,
            'message' => 'Daftar hotel dan villa.',
            'data' => $query->get(),
        ]);
    }

    public function verifyHotel(Request $request, int $id)
    {
        $data = $request->validate([
            'status' => 'required|in:active,rejected',
        ]);

        $hotel = Hotel::findOrFail($id);
        $hotel->update([
            'status' => $data['status'],
            'verified_by_admin_id' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Status hotel diperbarui.',
            'data' => $hotel,
        ]);
    }

    public function storeHotel(Request $request)
    {
        $data = $request->validate([
            'partner_id' => 'required|exists:partners,id',
            'name' => 'required|string|max:150',
            'property_type' => 'sometimes|in:villa,hotel',
            'description' => 'nullable|string',
            'address' => 'required|string',
            'city' => 'required|string|max:100',
            'region' => 'nullable|string|max:100',
            'bedrooms' => 'sometimes|integer|min:1',
            'max_guests' => 'sometimes|integer|min:1',
            'featured' => 'sometimes|boolean',
        ]);

        // Suffix prevents slug collisions when two properties share a name.
        $data['slug'] = Str::slug($data['name']) . '-' . Str::lower(Str::random(4));
        $data['status'] = 'active';
        $data['verified_by_admin_id'] = $request->user()->id;

        $hotel = Hotel::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Hotel ditambahkan.',
            'data' => $hotel,
        ], 201);
    }

    public function updateHotel(Request $request, int $id)
    {
        $hotel = Hotel::findOrFail($id);

        $data = $request->validate([
            'name' => 'sometimes|required|string|max:150',
            'property_type' => 'sometimes|in:villa,hotel',
            'description' => 'nullable|string',
            'address' => 'sometimes|required|string',
            'city' => 'sometimes|required|string|max:100',
            'region' => 'nullable|string|max:100',
            'bedrooms' => 'sometimes|integer|min:1',
            'max_guests' => 'sometimes|integer|min:1',
            'featured' => 'sometimes|boolean',
            'status' => 'sometimes|in:pending,active,inactive,rejected',
        ]);

        $hotel->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Hotel diperbarui.',
            'data' => $hotel,
        ]);
    }

    public function destroyHotel(int $id)
    {
        Hotel::findOrFail($id)->delete();

        return response()->json([
            'success' => true,
            'message' => 'Hotel dihapus.',
        ]);
    }

    public function storeRoom(Request $request, int $hotelId)
    {
        Hotel::findOrFail($hotelId);

        $data = $request->validate([
            'room_name' => 'required|string|max:100',
            'room_type' => 'required|string|max:50',
            'base_price' => 'required|numeric|gt:0',
            'capacity' => 'required|integer|min:1',
        ]);

        $data['hotel_id'] = $hotelId;
        $room = Room::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Kamar ditambahkan.',
            'data' => $room,
        ], 201);
    }

    public function updateRoom(Request $request, int $id)
    {
        $room = Room::findOrFail($id);

        $data = $request->validate([
            'room_name' => 'sometimes|required|string|max:100',
            'room_type' => 'sometimes|required|string|max:50',
            'base_price' => 'sometimes|required|numeric|gt:0',
            'capacity' => 'sometimes|required|integer|min:1',
        ]);

        $room->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Kamar diperbarui.',
            'data' => $room,
        ]);
    }

    public function destroyRoom(int $id)
    {
        Room::findOrFail($id)->delete();

        return response()->json([
            'success' => true,
            'message' => 'Kamar dihapus.',
        ]);
    }
}
