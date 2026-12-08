<?php

namespace Database\Seeders;

use App\Models\Customer;
use App\Models\Hotel;
use App\Models\Partner;
use App\Models\Role;
use App\Models\Room;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run()
    {
        $adminRole    = Role::firstOrCreate(['role_name' => 'Admin']);
        $partnerRole  = Role::firstOrCreate(['role_name' => 'Partner']);
        $customerRole = Role::firstOrCreate(['role_name' => 'Customer']);

        $password = Hash::make('Demo12345');

        $admin = User::firstOrCreate(
            ['email' => 'admin@tripstay.test'],
            ['name' => 'Admin TripStay', 'password' => $password, 'role_id' => $adminRole->id, 'status' => 'active']
        );

        $partnerUser = User::firstOrCreate(
            ['email' => 'partner@tripstay.test'],
            ['name' => 'Mitra Villa Demo', 'password' => $password, 'phone' => '081200000001', 'role_id' => $partnerRole->id, 'status' => 'active']
        );

        $customerUser = User::firstOrCreate(
            ['email' => 'customer@tripstay.test'],
            ['name' => 'Customer Demo', 'password' => $password, 'phone' => '081200000002', 'role_id' => $customerRole->id, 'status' => 'active']
        );

        Customer::firstOrCreate(
            ['user_id' => $customerUser->id],
            ['full_name' => 'Customer Demo', 'point_balance' => 100]
        );

        $partner = Partner::firstOrCreate(
            ['user_id' => $partnerUser->id],
            ['company_name' => 'Mitra Villa Demo', 'verify_status' => 'pending']
        );

        $hotel = Hotel::firstOrCreate(
            ['name' => 'Villa Sunset View', 'partner_id' => $partner->id],
            ['description' => 'Villa keluarga dengan pemandangan pegunungan.', 'address' => 'Jl. Puncak No. 1', 'city' => 'Bogor', 'status' => 'pending']
        );

        Room::firstOrCreate(
            ['hotel_id' => $hotel->id, 'room_name' => 'Deluxe Room'],
            ['room_type' => 'Deluxe', 'base_price' => 1500000, 'capacity' => 4]
        );
    }
}
