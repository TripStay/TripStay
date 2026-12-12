<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Voucher extends Model
{
    use HasFactory;

    protected $table = 'vouchers';

    protected $fillable = [
        'code',
        'name',
        'discount_type',
        'discount_value',
        'min_transaction',
        'max_discount',
        'quota',
        'used_count',
        'valid_from',
        'valid_until',
        'is_active',
    ];

    protected $casts = [
        'discount_value'  => 'float',
        'min_transaction' => 'float',
        'max_discount'    => 'float',
        'quota'           => 'integer',
        'used_count'      => 'integer',
        'valid_from'      => 'date',
        'valid_until'     => 'date',
        'is_active'       => 'boolean',
    ];

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    public function validateUsage(float $subtotal): ?string
    {
        if (!$this->is_active) {
            return 'Voucher sudah tidak aktif.';
        }

        $today = Carbon::today();

        if ($this->valid_from && $today->lt($this->valid_from)) {
            return 'Voucher belum berlaku.';
        }

        if ($this->valid_until && $today->gt($this->valid_until)) {
            return 'Voucher sudah kedaluwarsa.';
        }

        if ($this->quota !== null && $this->used_count >= $this->quota) {
            return 'Kuota voucher sudah habis.';
        }

        if ($subtotal < (float) $this->min_transaction) {
            return 'Minimal transaksi untuk voucher ini adalah Rp ' . number_format($this->min_transaction, 0, ',', '.');
        }

        return null;
    }

    public function calculateDiscount(float $subtotal): float
    {
        if ($this->discount_type === 'percentage') {
            $discount = $subtotal * ((float) $this->discount_value / 100);
            if ($this->max_discount !== null) {
                $discount = min($discount, (float) $this->max_discount);
            }
        } else {
            $discount = (float) $this->discount_value;
        }

        return round(min($discount, $subtotal), 2);
    }
}
