<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Hotel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class HotelController extends Controller
{
    public function index(Request $request)
    {
        $query = Hotel::withCount('rooms')->withMin('rooms', 'base_price');

        if ($request->filled('city')) {
            $query->where('city', 'like', '%' . $request->city . '%');
        }

        // cari berdasarkan nama hotel, kota, atau alamat
        if ($request->filled('search')) {
            $keyword = $request->search;
            $query->where(function ($q) use ($keyword) {
                $q->where('name', 'like', "%{$keyword}%")
                    ->orWhere('city', 'like', "%{$keyword}%")
                    ->orWhere('address', 'like', "%{$keyword}%");
            });
        }

        if ($request->filled('min_rating')) {
            $query->where('rating', '>=', (float) $request->min_rating);
        }

        $hotels = $query->orderBy('rating', 'desc')->get();

        return response()->json([
            'success' => true,
            'message' => 'Data hotel berhasil diambil',
            'data' => $hotels,
        ]);
    }

    public function show($id)
    {
        $hotel = Hotel::with(['rooms', 'reviews.customer'])->find($id);

        if (!$hotel) {
            return response()->json([
                'success' => false,
                'message' => 'Hotel tidak ditemukan',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $hotel,
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'city' => 'required|string|max:100',
            'address' => 'required|string',
            'description' => 'nullable|string',
            'rating' => 'nullable|numeric|min:0|max:5',
            'image_url' => 'nullable|url|max:255',
            'facilities' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Data hotel tidak valid',
                'errors' => $validator->errors(),
            ], 422);
        }

        $hotel = Hotel::create($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Hotel berhasil ditambahkan',
            'data' => $hotel,
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $hotel = Hotel::find($id);

        if (!$hotel) {
            return response()->json([
                'success' => false,
                'message' => 'Hotel tidak ditemukan',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|required|string|max:255',
            'city' => 'sometimes|required|string|max:100',
            'address' => 'sometimes|required|string',
            'description' => 'nullable|string',
            'rating' => 'nullable|numeric|min:0|max:5',
            'image_url' => 'nullable|url|max:255',
            'facilities' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Input update hotel tidak valid',
                'errors' => $validator->errors(),
            ], 422);
        }

        $hotel->update($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Data hotel berhasil diupdate',
            'data' => $hotel,
        ]);
    }

    public function destroy($id)
    {
        $hotel = Hotel::find($id);

        if (!$hotel) {
            return response()->json([
                'success' => false,
                'message' => 'Hotel tidak ditemukan',
            ], 404);
        }

        $hotel->delete();

        return response()->json([
            'success' => true,
            'message' => 'Hotel berhasil dihapus',
        ]);
    }
}