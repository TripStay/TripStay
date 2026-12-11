<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Hotel extends Model
{
    protected $fillable = [
        'partner_id',
        'slug',
        'property_type',
        'name',
        'description',
        'address',
        'city',
        'region',
        'bedrooms',
        'max_guests',
        'featured',
        'status',
        'verified_by_admin_id',
    ];

    public function partner()
    {
        return $this->belongsTo(Partner::class);
    }

    public function rooms()
    {
        return $this->hasMany(Room::class);
    }
}
