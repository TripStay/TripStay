<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Hotel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class VillaController extends Controller
{
    public function index(Request $request)
    {
        $query = Hotel::withCount('rooms')->withMin('rooms', 'base_price');

        if ($request->filled('city')) {
            $query->where('city', 'like', '%' . $request->city . '%');
        }

        // cari berdasarkan nama villa, kota, atau alamat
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

        $villas = $query->orderBy('rating', 'desc')->get();

        return response()->json([
            'success' => true,
            'message' => 'Data villa berhasil diambil',
            'data' => $villas,
        ]);
    }

    public function show($id)
    {
        $villa = Villa::with(['rooms', 'reviews.customer'])->find($id);

        if (!$villa) {
            return response()->json([
                'success' => false,
                'message' => 'Villa tidak ditemukan',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $villa,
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
                'message' => 'Data villa tidak valid',
                'errors' => $validator->errors(),
            ], 422);
        }

        $villa = Hotel::create($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Villa berhasil ditambahkan',
            'data' => $villa,
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $villa = Villa::find($id);

        if (!$villa) {
            return response()->json([
                'success' => false,
                'message' => 'Villa tidak ditemukan',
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
                'message' => 'Input update villa tidak valid',
                'errors' => $validator->errors(),
            ], 422);
        }

        $villa->update($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Data villa berhasil diupdate',
            'data' => $villa,
        ]);
    }

    public function destroy($id)
    {
        $villa = Villa::find($id);

        if (!$villa) {
            return response()->json([
                'success' => false,
                'message' => 'Villa tidak ditemukan',
            ], 404);
        }

        $villa->delete();

        return response()->json([
            'success' => true,
            'message' => 'Villa berhasil dihapus',
        ]);
    }
}