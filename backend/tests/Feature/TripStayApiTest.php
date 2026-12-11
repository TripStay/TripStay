<?php

namespace Tests\Feature;

use App\Models\Hotel;
use App\Models\Room;
use App\Models\User;
use App\Models\Voucher;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TripStayApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_auth_register_login_profile_and_logout()
    {
        $register = $this->postJson('/api/v1/auth/register', [
            'name'                  => 'Siti Rahma',
            'email'                 => 'siti@example.com',
            'password'              => 'secret123',
            'password_confirmation' => 'secret123',
            'phone'                 => '08123456789',
        ]);

        $register->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonStructure([
                'data' => ['user', 'customer', 'token', 'token_type'],
            ]);

        $token = $register->json('data.token');

        $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/v1/auth/me')
            ->assertStatus(200)
            ->assertJsonPath('data.email', 'siti@example.com');

        $this->withHeader('Authorization', 'Bearer ' . $token)
            ->putJson('/api/v1/auth/profile', [
                'name'    => 'Siti Rahmawati',
                'address' => 'Bandung',
            ])
            ->assertStatus(200)
            ->assertJsonPath('data.name', 'Siti Rahmawati')
            ->assertJsonPath('data.customer.address', 'Bandung');

        $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/v1/auth/logout')
            ->assertStatus(200);

        $this->postJson('/api/v1/auth/login', [
            'email'    => 'siti@example.com',
            'password' => 'secret123',
        ])->assertStatus(200)
          ->assertJsonPath('success', true);
    }

    public function test_seeder_and_public_catalog_endpoints()
    {
        $this->seed(DatabaseSeeder::class);

        $this->getJson('/api/v1/hotels?city=Bali')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data');

        $room = Room::first();

        $this->getJson('/api/v1/rooms/' . $room->id . '/availability?check_in=' . now()->addDays(2)->toDateString() . '&check_out=' . now()->addDays(4)->toDateString())
            ->assertStatus(200)
            ->assertJsonPath('data.available', true)
            ->assertJsonPath('data.total_nights', 2);

        $this->postJson('/api/v1/vouchers/validate', [
            'code'     => 'TRIPSTAY10',
            'subtotal' => 1000000,
        ])->assertStatus(200)
          ->assertJsonPath('data.discount_amount', 100000)
          ->assertJsonPath('data.final_total', 900000);
    }

    public function test_full_booking_voucher_payment_conflict_and_review_flow()
    {
        $this->seed(DatabaseSeeder::class);

        $customerUser = User::where('email', 'budi@tripstay.com')->first();
        $token = $customerUser->createToken('test')->plainTextToken;

        $room = Room::where('room_number', '101')->first();
        $checkIn = now()->addDays(5)->toDateString();
        $checkOut = now()->addDays(7)->toDateString();

        $bookingRes = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/v1/bookings', [
                'room_id'      => $room->id,
                'voucher_code' => 'TRIPSTAY10',
                'check_in'     => $checkIn,
                'check_out'    => $checkOut,
            ]);

        $bookingRes->assertStatus(201)
            ->assertJsonPath('data.discount_amount', 170000)
            ->assertJsonPath('data.total_price', 1530000)
            ->assertJsonPath('data.status', 'pending');

        $bookingId = $bookingRes->json('data.id');
        $this->assertNotEmpty($bookingRes->json('data.booking_code'));
        $this->assertEquals(1, Voucher::where('code', 'TRIPSTAY10')->value('used_count'));

        $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/v1/bookings', [
                'room_id'   => $room->id,
                'check_in'  => now()->addDays(6)->toDateString(),
                'check_out' => now()->addDays(8)->toDateString(),
            ])->assertStatus(409);

        $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/v1/payments/pay', [
                'booking_id' => $bookingId,
                'method'     => 'transfer_bca',
                'amount'     => 100000,
            ])->assertStatus(422);

        $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/v1/payments/pay', [
                'booking_id' => $bookingId,
                'method'     => 'transfer_bca',
                'amount'     => 1530000,
            ])->assertStatus(201)
              ->assertJsonPath('data.booking.status', 'paid');

        $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/v1/payments/' . $bookingId)
            ->assertStatus(200)
            ->assertJsonPath('data.status', 'paid');

        $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/v1/reviews', [
                'booking_id' => $bookingId,
                'rating'     => 5,
                'comment'    => 'Kamar bersih dan nyaman sekali!',
            ])->assertStatus(201)
              ->assertJsonPath('data.rating', 5);

        $this->assertEquals(5.0, Hotel::find($room->hotel_id)->rating);
    }

    public function test_booking_cancellation_and_admin_authorization()
    {
        $this->seed(DatabaseSeeder::class);

        $customerUser = User::where('email', 'budi@tripstay.com')->first();
        $adminUser = User::where('email', 'admin@tripstay.com')->first();
        $room = Room::where('room_number', '102')->first();

        $this->actingAs($customerUser, 'sanctum')
            ->postJson('/api/v1/hotels', [
                'name'    => 'Hotel Ilegal',
                'city'    => 'Jakarta',
                'address' => 'Jl. Test',
            ])->assertStatus(403);

        $this->actingAs($adminUser, 'sanctum')
            ->postJson('/api/v1/hotels', [
                'name'    => 'TripStay Bandung',
                'city'    => 'Bandung',
                'address' => 'Jl. Dago No. 1',
            ])->assertStatus(201);

        $bookingRes = $this->actingAs($customerUser, 'sanctum')
            ->postJson('/api/v1/bookings', [
                'room_id'      => $room->id,
                'voucher_code' => 'HEMAT50K',
                'check_in'     => now()->addDays(10)->toDateString(),
                'check_out'    => now()->addDays(12)->toDateString(),
            ])->assertStatus(201);

        $bookingId = $bookingRes->json('data.id');
        $this->assertEquals(1, Voucher::where('code', 'HEMAT50K')->value('used_count'));

        $this->actingAs($customerUser, 'sanctum')
            ->patchJson('/api/v1/bookings/' . $bookingId . '/cancel')
            ->assertStatus(200)
            ->assertJsonPath('data.status', 'cancelled');

        $this->assertEquals(0, Voucher::where('code', 'HEMAT50K')->value('used_count'));

        $this->actingAs($adminUser, 'sanctum')
            ->patchJson('/api/v1/bookings/' . $bookingId . '/status', [
                'status' => 'completed',
            ])->assertStatus(200)
              ->assertJsonPath('data.status', 'completed');
    }
}
