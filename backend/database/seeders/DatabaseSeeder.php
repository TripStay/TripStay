<?php

namespace Database\Seeders;

use App\Models\Customer;
use App\Models\Hotel;
use App\Models\Room;
use App\Models\User;
use App\Models\Voucher;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run()
    {
        User::firstOrCreate(
            ['email' => 'admin@tripstay.com'],
            [
                'name'     => 'Admin TripStay',
                'password' => Hash::make('password123'),
                'role'     => 'admin',
            ]
        );

        $customerUser = User::firstOrCreate(
            ['email' => 'budi@tripstay.com'],
            [
                'name'     => 'Budi Santoso',
                'password' => Hash::make('password123'),
                'role'     => 'customer',
            ]
        );

        Customer::firstOrCreate(
            ['email' => 'budi@tripstay.com'],
            [
                'user_id'   => $customerUser->id,
                'name'      => 'Budi Santoso',
                'phone'     => '081234567890',
                'address'   => 'Jl. Sudirman No. 10, Jakarta',
                'id_number' => '3171012345670001',
            ]
        );

        $baliHotel = Hotel::firstOrCreate(
            ['name' => 'TripStay Resort Seminyak'],
            [
                'city'        => 'Bali',
                'address'     => 'Jl. Kayu Aya No. 88, Seminyak, Badung, Bali',
                'description' => 'Resort modern dekat pantai Seminyak dengan kolam renang infinity.',
                'rating'      => 4.8,
                'image_url'   => 'https://images.unsplash.com/photo-1566073771259-6a8506099945',
                'facilities'  => ['WiFi', 'Swimming Pool', 'Spa', 'Restaurant', 'Parking'],
            ]
        );

        Room::firstOrCreate(
            ['hotel_id' => $baliHotel->id, 'room_number' => '101'],
            [
                'name'        => 'Deluxe Ocean View',
                'type'        => 'deluxe',
                'description' => 'Kamar luas dengan balkon menghadap laut.',
                'capacity'    => 2,
                'base_price'  => 850000,
                'status'      => 'available',
                'image_url'   => 'https://images.unsplash.com/photo-1590490360182-c33d57733427',
                'facilities'  => ['King Bed', 'AC', 'WiFi', 'Balcony', 'Smart TV'],
            ]
        );

        Room::firstOrCreate(
            ['hotel_id' => $baliHotel->id, 'room_number' => '201'],
            [
                'name'        => 'Family Suite Pool Access',
                'type'        => 'suite',
                'description' => 'Suite keluarga dengan akses langsung ke kolam renang.',
                'capacity'    => 4,
                'base_price'  => 1500000,
                'status'      => 'available',
                'image_url'   => 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b',
                'facilities'  => ['2 Queen Beds', 'AC', 'WiFi', 'Pool Access', 'Mini Bar'],
            ]
        );

        $jogjaHotel = Hotel::firstOrCreate(
            ['name' => 'TripStay Heritage Malioboro'],
            [
                'city'        => 'Yogyakarta',
                'address'     => 'Jl. Malioboro No. 45, Yogyakarta',
                'description' => 'Hotel strategis di jantung kota Yogyakarta.',
                'rating'      => 4.6,
                'image_url'   => 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb',
                'facilities'  => ['WiFi', 'Restaurant', 'Meeting Room', 'Parking'],
            ]
        );

        Room::firstOrCreate(
            ['hotel_id' => $jogjaHotel->id, 'room_number' => '102'],
            [
                'name'        => 'Standard Twin',
                'type'        => 'standard',
                'description' => 'Kamar nyaman untuk perjalanan bisnis maupun liburan.',
                'capacity'    => 2,
                'base_price'  => 450000,
                'status'      => 'available',
                'image_url'   => 'https://images.unsplash.com/photo-1611892440504-42a792e24d32',
                'facilities'  => ['Twin Beds', 'AC', 'WiFi', 'Hot Shower'],
            ]
        );

        Voucher::firstOrCreate(
            ['code' => 'TRIPSTAY10'],
            [
                'name'            => 'Diskon 10% Pengguna Baru',
                'discount_type'   => 'percentage',
                'discount_value'  => 10,
                'min_transaction' => 300000,
                'max_discount'    => 200000,
                'quota'           => 100,
                'used_count'      => 0,
                'valid_from'      => now()->subDay()->toDateString(),
                'valid_until'     => now()->addYear()->toDateString(),
                'is_active'       => true,
            ]
        );

        Voucher::firstOrCreate(
            ['code' => 'HEMAT50K'],
            [
                'name'            => 'Potongan Langsung Rp 50.000',
                'discount_type'   => 'fixed',
                'discount_value'  => 50000,
                'min_transaction' => 250000,
                'max_discount'    => null,
                'quota'           => 50,
                'used_count'      => 0,
                'valid_from'      => now()->subDay()->toDateString(),
                'valid_until'     => now()->addYear()->toDateString(),
                'is_active'       => true,
            ]
        );
    }
}
