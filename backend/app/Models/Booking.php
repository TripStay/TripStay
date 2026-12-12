<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    use HasFactory;

    protected $table = 'bookings';
<<<<<<< Updated upstream
    public $timestamps = false; 
=======
>>>>>>> Stashed changes

    protected $fillable = [
        'customer_id',
        'room_id',
        'voucher_id',
        'check_in',
        'check_out',
        'discount_amount',
        'total_price',
        'status',
    ];

    protected $casts = [
        'check_in'        => 'date:Y-m-d',
        'check_out'       => 'date:Y-m-d',
        'discount_amount' => 'float',
        'total_price'     => 'float',
    ];

    public function customer()
    {
        return $this->belongsTo(Customer::class);
    }

    public function room()
    {
        return $this->belongsTo(Room::class);
    }

    public function voucher()
    {
        return $this->belongsTo(Voucher::class);
    }

    public function payment()
    {
        return $this->hasOne(Payment::class);
    }

    public function review()
    {
        return $this->hasOne(Review::class);
    }
}
