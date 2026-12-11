<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Room extends Model
{
    use HasFactory;

    protected $table = 'rooms';

    protected $fillable = [
        'hotel_id',
        'room_number',
        'name',
        'type',
        'description',
        'capacity',
        'base_price',
        'status',
        'image_url',
        'facilities',
    ];

    protected $casts = [
        'capacity'   => 'integer',
        'base_price' => 'float',
        'facilities' => 'array',
    ];

    public function hotel()
    {
        return $this->belongsTo(Hotel::class);
    }

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    public function isAvailableForDates(string $checkIn, string $checkOut): bool
    {
        if ($this->status !== 'available') {
            return false;
        }

        return !$this->bookings()
            ->whereIn('status', ['pending', 'paid', 'confirmed', 'checked_in'])
            ->where(function ($query) use ($checkIn, $checkOut) {
                $query->where('check_in', '<', $checkOut)
                      ->where('check_out', '>', $checkIn);
            })
            ->exists();
    }
}
