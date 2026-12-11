<?php

namespace Database\Seeders;

use App\Models\Customer;
use App\Models\Hotel;
use App\Models\Partner;
use App\Models\Role;
use App\Models\Room;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    // Data selaras dengan ppw_anjay_daffa_data_keren/database/seed.sql & frontend/src/data/mockData.ts
    // Password semua akun dummy: password123
    public function run()
    {
        $roles = [];
        foreach (['Customer', 'Partner', 'Admin', 'Super_Admin', 'Customer_Support'] as $name) {
            $roles[$name] = Role::firstOrCreate(['role_name' => $name]);
        }

        $password = Hash::make('password123');

        $superAdmin = User::firstOrCreate(
            ['email' => 'superadmin@hoteldemo.test'],
            ['name' => 'Super Admin', 'password' => $password, 'phone' => '081200000001', 'role_id' => $roles['Super_Admin']->id, 'status' => 'active']
        );

        $admin = User::firstOrCreate(
            ['email' => 'admin.verif@hoteldemo.test'],
            ['name' => 'Admin Verifikator', 'password' => $password, 'phone' => '081200000002', 'role_id' => $roles['Admin']->id, 'status' => 'active']
        );

        $partnerUser1 = User::firstOrCreate(
            ['email' => 'partner.nusantara@hoteldemo.test'],
            ['name' => 'PT Nusantara Hospitality Demo', 'password' => $password, 'phone' => '081200000004', 'role_id' => $roles['Partner']->id, 'status' => 'active']
        );

        $partnerUser2 = User::firstOrCreate(
            ['email' => 'partner.samudra@hoteldemo.test'],
            ['name' => 'CV Samudra Resort Group Demo', 'password' => $password, 'phone' => '081200000005', 'role_id' => $roles['Partner']->id, 'status' => 'active']
        );

        $partnerPendingUser = User::firstOrCreate(
            ['email' => 'partner.baru@hoteldemo.test'],
            ['name' => 'CV Villa Puncak Lestari', 'password' => $password, 'phone' => '081200000009', 'role_id' => $roles['Partner']->id, 'status' => 'active']
        );

        $customersData = [
            ['email' => 'budi.santoso@example.test', 'name' => 'Budi Santoso (Dummy)', 'phone' => '081200000006', 'points' => 250],
            ['email' => 'siti.rahma@example.test', 'name' => 'Siti Rahmawati (Dummy)', 'phone' => '081200000007', 'points' => 120],
            ['email' => 'andi.wijaya@example.test', 'name' => 'Andi Wijaya (Dummy)', 'phone' => '081200000008', 'points' => 0],
        ];
        foreach ($customersData as $c) {
            $u = User::firstOrCreate(
                ['email' => $c['email']],
                ['name' => $c['name'], 'password' => $password, 'phone' => $c['phone'], 'role_id' => $roles['Customer']->id, 'status' => 'active']
            );
            Customer::firstOrCreate(['user_id' => $u->id], ['full_name' => $c['name'], 'point_balance' => $c['points']]);
        }

        $partner1 = Partner::firstOrCreate(
            ['user_id' => $partnerUser1->id],
            ['company_name' => 'PT Nusantara Hospitality Demo', 'verify_status' => 'verified', 'verified_by_admin_id' => $admin->id]
        );
        $partner2 = Partner::firstOrCreate(
            ['user_id' => $partnerUser2->id],
            ['company_name' => 'CV Samudra Resort Group Demo', 'verify_status' => 'verified', 'verified_by_admin_id' => $admin->id]
        );
        Partner::firstOrCreate(
            ['user_id' => $partnerPendingUser->id],
            ['company_name' => 'CV Villa Puncak Lestari', 'verify_status' => 'pending']
        );

        $hotel1 = Hotel::firstOrCreate(
            ['slug' => 'grand-menteng-plaza-hotel'],
            ['partner_id' => $partner1->id, 'property_type' => 'hotel', 'name' => 'Grand Menteng Plaza Hotel', 'description' => 'Hotel bisnis modern di pusat kota Jakarta.', 'address' => 'Jl. Raya Menteng Dummy No. 45', 'city' => 'Jakarta', 'region' => 'DKI Jakarta', 'bedrooms' => 2, 'max_guests' => 4, 'featured' => true, 'status' => 'active', 'verified_by_admin_id' => $admin->id]
        );
        $hotel2 = Hotel::firstOrCreate(
            ['slug' => 'bandung-highland-boutique'],
            ['partner_id' => $partner1->id, 'property_type' => 'villa', 'name' => 'Bandung Highland Boutique', 'description' => 'Penginapan sejuk bernuansa alam di dataran tinggi Dago.', 'address' => 'Jl. Dago Pakar Demo No. 12', 'city' => 'Bandung', 'region' => 'Jawa Barat', 'bedrooms' => 2, 'max_guests' => 4, 'featured' => true, 'status' => 'active', 'verified_by_admin_id' => $admin->id]
        );
        $hotel3 = Hotel::firstOrCreate(
            ['slug' => 'kuta-sunset-beach-resort'],
            ['partner_id' => $partner2->id, 'property_type' => 'villa', 'name' => 'Kuta Sunset Beach Resort', 'description' => 'Resor tepi pantai dengan kolam renang infinity.', 'address' => 'Jl. Pantai Kuta Fiktif No. 88', 'city' => 'Bali', 'region' => 'Bali', 'bedrooms' => 3, 'max_guests' => 6, 'featured' => true, 'status' => 'active', 'verified_by_admin_id' => $admin->id]
        );
        $hotel4 = Hotel::firstOrCreate(
            ['slug' => 'villa-sunset-view'],
            ['partner_id' => $partner1->id, 'property_type' => 'villa', 'name' => 'Villa Sunset View', 'description' => 'Villa keluarga di Puncak (menunggu verifikasi admin).', 'address' => 'Puncak, Bogor', 'city' => 'Bogor', 'region' => 'Jawa Barat', 'bedrooms' => 3, 'max_guests' => 6, 'featured' => false, 'status' => 'pending']
        );

        // Fasilitas & foto contoh sesuai seed.sql & mockData.ts
        $wifiId = DB::table('facilities')->where('name', 'Wi-Fi Gratis')->value('id')
            ?? DB::table('facilities')->insertGetId(['name' => 'Wi-Fi Gratis', 'type' => 'Umum', 'created_at' => now(), 'updated_at' => now()]);
        $poolId = DB::table('facilities')->where('name', 'Kolam Renang Outdoor')->value('id')
            ?? DB::table('facilities')->insertGetId(['name' => 'Kolam Renang Outdoor', 'type' => 'Rekreasi', 'created_at' => now(), 'updated_at' => now()]);

        DB::table('hotel_facilities')->insertOrIgnore([
            ['hotel_id' => $hotel1->id, 'facility_id' => $wifiId],
            ['hotel_id' => $hotel3->id, 'facility_id' => $wifiId],
            ['hotel_id' => $hotel3->id, 'facility_id' => $poolId],
        ]);

        if (!DB::table('hotel_photos')->where('hotel_id', $hotel4->id)->exists()) {
            DB::table('hotel_photos')->insert([
                ['hotel_id' => $hotel1->id, 'photo_url' => '/images/villa-ubud.jpg', 'created_at' => now(), 'updated_at' => now()],
                ['hotel_id' => $hotel2->id, 'photo_url' => '/images/villa-forest.jpg', 'created_at' => now(), 'updated_at' => now()],
                ['hotel_id' => $hotel3->id, 'photo_url' => '/images/villa-ocean.jpg', 'created_at' => now(), 'updated_at' => now()],
                ['hotel_id' => $hotel4->id, 'photo_url' => '/images/villa-sunset.jpg', 'created_at' => now(), 'updated_at' => now()],
            ]);
        }

        $roomsData = [
            [$hotel1->id, 'Superior City View', 'Standard', 550000, 2],
            [$hotel1->id, 'Executive Deluxe King', 'Deluxe', 850000, 2],
            [$hotel2->id, 'Pine Forest Deluxe', 'Deluxe', 700000, 2],
            [$hotel2->id, 'Family Garden Suite', 'Suite', 1250000, 4],
            [$hotel3->id, 'Ocean Front Suite', 'Suite', 1500000, 2],
            [$hotel4->id, 'Villa Sunset 3 Kamar', 'Villa', 1500000, 6],
        ];
        foreach ($roomsData as [$hid, $rName, $rType, $price, $cap]) {
            Room::firstOrCreate(
                ['hotel_id' => $hid, 'room_name' => $rName],
                ['room_type' => $rType, 'base_price' => $price, 'capacity' => $cap]
            );
        }
    }
}
