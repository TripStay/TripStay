<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Voucher;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class VoucherController extends Controller
{
    public function index(Request $request)
    {
        $query = Voucher::query();

        if (!$request->boolean('all')) {
            $query->where('is_active', true);
        }

        return response()->json([
            'success' => true,
            'message' => 'Daftar voucher berhasil diambil.',
            'data'    => $query->orderBy('id', 'desc')->get(),
        ], 200);
    }

    public function show($id)
    {
        $voucher = Voucher::find($id);

        if (!$voucher) {
            return response()->json([
                'success' => false,
                'message' => 'Voucher tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data'    => $voucher,
        ], 200);
    }

    public function validateCode(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'code'     => 'required|string',
            'subtotal' => 'required|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal.',
                'errors'  => $validator->errors(),
            ], 422);
        }

        $voucher = Voucher::where('code', strtoupper(trim($request->code)))->first();

        if (!$voucher) {
            return response()->json([
                'success' => false,
                'message' => 'Kode voucher tidak ditemukan.',
            ], 404);
        }

        $subtotal = (float) $request->subtotal;
        $error = $voucher->validateUsage($subtotal);

        if ($error) {
            return response()->json([
                'success' => false,
                'message' => $error,
            ], 422);
        }

        $discount = $voucher->calculateDiscount($subtotal);

        return response()->json([
            'success' => true,
            'message' => 'Voucher valid.',
            'data'    => [
                'voucher'         => $voucher,
                'subtotal'        => $subtotal,
                'discount_amount' => $discount,
                'final_total'     => max(0, $subtotal - $discount),
            ],
        ], 200);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'code'            => 'required|string|max:50|unique:vouchers,code',
            'name'            => 'required|string|max:255',
            'discount_type'   => 'required|in:percentage,fixed',
            'discount_value'  => 'required|numeric|min:0',
            'min_transaction' => 'nullable|numeric|min:0',
            'max_discount'    => 'nullable|numeric|min:0',
            'quota'           => 'nullable|integer|min:1',
            'valid_from'      => 'nullable|date',
            'valid_until'     => 'nullable|date|after_or_equal:valid_from',
            'is_active'       => 'nullable|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi data voucher gagal.',
                'errors'  => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();
        $data['code'] = strtoupper(trim($data['code']));

        $voucher = Voucher::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Voucher berhasil dibuat.',
            'data'    => $voucher,
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $voucher = Voucher::find($id);

        if (!$voucher) {
            return response()->json([
                'success' => false,
                'message' => 'Voucher tidak ditemukan.',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'code'            => 'sometimes|required|string|max:50|unique:vouchers,code,' . $voucher->id,
            'name'            => 'sometimes|required|string|max:255',
            'discount_type'   => 'sometimes|required|in:percentage,fixed',
            'discount_value'  => 'sometimes|required|numeric|min:0',
            'min_transaction' => 'nullable|numeric|min:0',
            'max_discount'    => 'nullable|numeric|min:0',
            'quota'           => 'nullable|integer|min:1',
            'valid_from'      => 'nullable|date',
            'valid_until'     => 'nullable|date',
            'is_active'       => 'nullable|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi update voucher gagal.',
                'errors'  => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();
        if (isset($data['code'])) {
            $data['code'] = strtoupper(trim($data['code']));
        }

        $voucher->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Voucher berhasil diperbarui.',
            'data'    => $voucher,
        ], 200);
    }

    public function destroy($id)
    {
        $voucher = Voucher::find($id);

        if (!$voucher) {
            return response()->json([
                'success' => false,
                'message' => 'Voucher tidak ditemukan.',
            ], 404);
        }

        $voucher->delete();

        return response()->json([
            'success' => true,
            'message' => 'Voucher berhasil dihapus.',
        ], 200);
    }
}
