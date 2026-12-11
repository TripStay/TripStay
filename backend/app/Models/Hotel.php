<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Hotel extends Model
{
    use HasFactory;

    protected $table = 'hotels';

    protected $fillable = [
        'name',
        'city',
        'address',
        'description',
        'rating',
        'image_url',
        'facilities',
    ];

    protected $casts = [
        'rating'     => 'float',
        'facilities' => 'array',
    ];

    public function rooms()
    {
        return $this->hasMany(Room::class);
    }

    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    public function refreshRating(): void
    {
        $avg = $this->reviews()->avg('rating');
        $this->update([
            'rating' => $avg ? round($avg, 1) : 0,
        ]);
    }
}
