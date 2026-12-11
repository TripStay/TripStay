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
    // Mirrors database/seed.sql so local migrations match the team SQL dump.
    public function run()
    {
        $roles = [];
        foreach (['Customer', 'Partner', 'Admin', 'Super_Admin', 'Customer_Support'] as $name) {
            $roles[$name] = Role::firstOrCreate(['role_name' => $name]);
        }

        $password = Hash::make('password123');

        User::firstOrCreate(
            ['email' => 'superadmin@hoteldemo.test'],
            [
                'name' => 'Super Admin',
                'password' => $password,
                'phone' => '081200000001',
                'role_id' => $roles['Super_Admin']->id,
                'status' => 'active',
            ]
        );

        $admin = User::firstOrCreate(
            ['email' => 'admin.verif@hoteldemo.test'],
            [
                'name' => 'Admin Verifikator',
                'password' => $password,
                'phone' => '081200000002',
                'role_id' => $roles['Admin']->id,
                'status' => 'active',
            ]
        );

        $partnersData = [
            [
                'email' => 'partner.nusantara@hoteldemo.test',
                'company_name' => 'PT Nusantara Hospitality Demo',
                'phone' => '081200000004',
                'verify_status' => 'verified',
                'verified_by_admin_id' => $admin->id,
            ],
            [
                'email' => 'partner.samudra@hoteldemo.test',
                'company_name' => 'CV Samudra Resort Group Demo',
                'phone' => '081200000005',
                'verify_status' => 'verified',
                'verified_by_admin_id' => $admin->id,
            ],
            [
                'email' => 'partner.baru@hoteldemo.test',
                'company_name' => 'CV Villa Puncak Lestari',
                'phone' => '081200000009',
                'verify_status' => 'pending',
                'verified_by_admin_id' => null,
            ],
        ];

        $partners = [];
        foreach ($partnersData as $item) {
            $user = User::firstOrCreate(
                ['email' => $item['email']],
                [
                    'name' => $item['company_name'],
                    'password' => $password,
                    'phone' => $item['phone'],
                    'role_id' => $roles['Partner']->id,
                    'status' => 'active',
                ]
            );

            $partners[$item['email']] = Partner::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'company_name' => $item['company_name'],
                    'verify_status' => $item['verify_status'],
                    'verified_by_admin_id' => $item['verified_by_admin_id'],
                ]
            );
        }

        $customersData = [
            [
                'email' => 'budi.santoso@example.test',
                'name' => 'Budi Santoso (Dummy)',
                'phone' => '081200000006',
                'points' => 250,
            ],
            [
                'email' => 'siti.rahma@example.test',
                'name' => 'Siti Rahmawati (Dummy)',
                'phone' => '081200000007',
                'points' => 120,
            ],
            [
                'email' => 'andi.wijaya@example.test',
                'name' => 'Andi Wijaya (Dummy)',
                'phone' => '081200000008',
                'points' => 0,
            ],
        ];

        foreach ($customersData as $item) {
            $user = User::firstOrCreate(
                ['email' => $item['email']],
                [
                    'name' => $item['name'],
                    'password' => $password,
                    'phone' => $item['phone'],
                    'role_id' => $roles['Customer']->id,
                    'status' => 'active',
                ]
            );

            Customer::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'full_name' => $item['name'],
                    'point_balance' => $item['points'],
                ]
            );
        }

        $partner1 = $partners['partner.nusantara@hoteldemo.test'];
        $partner2 = $partners['partner.samudra@hoteldemo.test'];

        $hotelsData = [
            [
                'slug' => 'grand-menteng-plaza-hotel',
                'partner_id' => $partner1->id,
                'property_type' => 'hotel',
                'name' => 'Grand Menteng Plaza Hotel',
                'description' => 'Hotel bisnis modern di pusat kota Jakarta.',
                'address' => 'Jl. Raya Menteng Dummy No. 45',
                'city' => 'Jakarta',
                'region' => 'DKI Jakarta',
                'bedrooms' => 2,
                'max_guests' => 4,
                'featured' => true,
                'status' => 'active',
                'verified_by_admin_id' => $admin->id,
                'photo' => '/images/villa-ubud.jpg',
            ],
            [
                'slug' => 'bandung-highland-boutique',
                'partner_id' => $partner1->id,
                'property_type' => 'villa',
                'name' => 'Bandung Highland Boutique',
                'description' => 'Penginapan sejuk bernuansa alam di dataran tinggi Dago.',
                'address' => 'Jl. Dago Pakar Demo No. 12',
                'city' => 'Bandung',
                'region' => 'Jawa Barat',
                'bedrooms' => 2,
                'max_guests' => 4,
                'featured' => true,
                'status' => 'active',
                'verified_by_admin_id' => $admin->id,
                'photo' => '/images/villa-forest.jpg',
            ],
            [
                'slug' => 'kuta-sunset-beach-resort',
                'partner_id' => $partner2->id,
                'property_type' => 'villa',
                'name' => 'Kuta Sunset Beach Resort',
                'description' => 'Resor tepi pantai dengan kolam renang infinity.',
                'address' => 'Jl. Pantai Kuta Fiktif No. 88',
                'city' => 'Bali',
                'region' => 'Bali',
                'bedrooms' => 3,
                'max_guests' => 6,
                'featured' => true,
                'status' => 'active',
                'verified_by_admin_id' => $admin->id,
                'photo' => '/images/villa-ocean.jpg',
            ],
            [
                'slug' => 'villa-sunset-view',
                'partner_id' => $partner1->id,
                'property_type' => 'villa',
                'name' => 'Villa Sunset View',
                'description' => 'Villa keluarga di Puncak (menunggu verifikasi admin).',
                'address' => 'Puncak, Bogor',
                'city' => 'Bogor',
                'region' => 'Jawa Barat',
                'bedrooms' => 3,
                'max_guests' => 6,
                'featured' => false,
                'status' => 'pending',
                'verified_by_admin_id' => null,
                'photo' => '/images/villa-sunset.jpg',
            ],
        ];

        $hotels = [];
        foreach ($hotelsData as $item) {
            $photo = $item['photo'];
            unset($item['photo']);

            $hotel = Hotel::firstOrCreate(
                ['slug' => $item['slug']],
                $item
            );

            $hotels[$item['slug']] = $hotel;

            if (!DB::table('hotel_photos')->where('hotel_id', $hotel->id)->exists()) {
                DB::table('hotel_photos')->insert([
                    'hotel_id' => $hotel->id,
                    'photo_url' => $photo,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        $wifiId = DB::table('facilities')->where('name', 'Wi-Fi Gratis')->value('id')
            ?? DB::table('facilities')->insertGetId([
                'name' => 'Wi-Fi Gratis',
                'type' => 'Umum',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

        $poolId = DB::table('facilities')->where('name', 'Kolam Renang Outdoor')->value('id')
            ?? DB::table('facilities')->insertGetId([
                'name' => 'Kolam Renang Outdoor',
                'type' => 'Rekreasi',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

        DB::table('hotel_facilities')->insertOrIgnore([
            ['hotel_id' => $hotels['grand-menteng-plaza-hotel']->id, 'facility_id' => $wifiId],
            ['hotel_id' => $hotels['kuta-sunset-beach-resort']->id, 'facility_id' => $wifiId],
            ['hotel_id' => $hotels['kuta-sunset-beach-resort']->id, 'facility_id' => $poolId],
        ]);

        $roomsData = [
            ['grand-menteng-plaza-hotel', 'Superior City View', 'Standard', 550000, 2],
            ['grand-menteng-plaza-hotel', 'Executive Deluxe King', 'Deluxe', 850000, 2],
            ['bandung-highland-boutique', 'Pine Forest Deluxe', 'Deluxe', 700000, 2],
            ['bandung-highland-boutique', 'Family Garden Suite', 'Suite', 1250000, 4],
            ['kuta-sunset-beach-resort', 'Ocean Front Suite', 'Suite', 1500000, 2],
            ['villa-sunset-view', 'Villa Sunset 3 Kamar', 'Villa', 1500000, 6],
        ];

        foreach ($roomsData as [$slug, $roomName, $roomType, $price, $capacity]) {
            Room::firstOrCreate(
                [
                    'hotel_id' => $hotels[$slug]->id,
                    'room_name' => $roomName,
                ],
                [
                    'room_type' => $roomType,
                    'base_price' => $price,
                    'capacity' => $capacity,
                ]
            );
        }
    }
}
