<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Facility;
use App\Models\Hotel;
use App\Models\HotelPhoto;
use App\Models\Partner;
use App\Models\Payment;
use App\Models\Review;
use App\Models\Room;
use App\Models\User;
use App\Models\Voucher;
use App\Models\WisataDestination;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    public function dashboard()
    {
        $totalRevenue = (float) Payment::where('status', 'paid')->sum('amount');
        $activeReservations = Booking::whereIn('status', ['pending', 'paid', 'confirmed', 'checked_in'])->count();
        $totalBookings = Booking::count();
        $totalVillas = Hotel::count();
        $totalWisata = WisataDestination::count();
        $totalUsers = User::count();
        $totalPartners = Partner::count();
        $pendingPartners = Partner::where('verify_status', 'pending')->count();
        $pendingHotels = Hotel::where('status', 'pending')->count();

        $reviewCount = Review::count();
        $averageRating = $reviewCount > 0 ? round((float) Review::avg('rating'), 1) : 0.0;

        // Build 6-month real series ending current month.
        $monthlySeries = [];
        for ($i = 5; $i >= 0; $i--) {
            $monthStart = Carbon::now()->startOfMonth()->subMonths($i);
            $monthEnd = $monthStart->copy()->endOfMonth();

            $bookingsCount = Booking::whereBetween('created_at', [$monthStart, $monthEnd])->count();
            $revenueSum = (float) Payment::where('status', 'paid')
                ->whereBetween('pay_date', [$monthStart, $monthEnd])
                ->sum('amount');

            $monthlySeries[] = [
                'month' => $monthStart->locale('id')->translatedFormat('M Y'),
                'short_month' => $monthStart->format('M'),
                'bookings' => $bookingsCount,
                'revenue' => $revenueSum,
            ];
        }

        // Real per-property performance.
        $hotels = Hotel::with('rooms')->get();
        $propertyPerformance = $hotels->map(function (Hotel $hotel) {
            $roomIds = $hotel->rooms->pluck('id')->all();
            $count = empty($roomIds)
                ? 0
                : Booking::whereIn('room_id', $roomIds)->where('status', '!=', 'cancelled')->count();
            $revenue = empty($roomIds)
                ? 0.0
                : (float) Booking::whereIn('room_id', $roomIds)
                    ->whereIn('status', ['paid', 'confirmed', 'checked_in', 'completed'])
                    ->sum('total_price');

            return [
                'id' => $hotel->id,
                'name' => $hotel->name,
                'city' => $hotel->city,
                'status' => $hotel->status,
                'bookings_count' => $count,
                'revenue' => $revenue,
            ];
        })->sortByDesc('bookings_count')->values()->all();

        // Next 7-day occupancy grid derived strictly from real bookings.
        $days = [];
        for ($d = 0; $d < 7; $d++) {
            $days[] = Carbon::today()->addDays($d)->format('Y-m-d');
        }
        $occupancyCalendar = $hotels->map(function (Hotel $hotel) use ($days) {
            $roomIds = $hotel->rooms->pluck('id')->all();
            $activeBookings = empty($roomIds)
                ? collect()
                : Booking::whereIn('room_id', $roomIds)
                    ->whereIn('status', ['pending', 'paid', 'confirmed', 'checked_in'])
                    ->where('check_out', '>=', $days[0])
                    ->get(['check_in', 'check_out', 'status', 'booking_code']);

            $slots = [];
            foreach ($days as $day) {
                $match = $activeBookings->first(function ($b) use ($day) {
                    return $b->check_in->format('Y-m-d') <= $day && $b->check_out->format('Y-m-d') > $day;
                });
                $slots[] = [
                    'date' => $day,
                    'occupied' => $match !== null,
                    'booking_code' => $match?->booking_code,
                    'status' => $match?->status,
                ];
            }

            return [
                'hotel_id' => $hotel->id,
                'hotel_name' => $hotel->name,
                'slots' => $slots,
            ];
        })->values()->all();

        $recentBookings = Booking::with(['customer.user', 'room.hotel.photos', 'wisata', 'latestPayment'])
            ->orderByDesc('id')
            ->limit(6)
            ->get();

        $activeVouchers = Voucher::where('status', 'active')
            ->orderByDesc('id')
            ->limit(4)
            ->get();

        $recentReviews = Review::with(['customer', 'booking.room.hotel', 'booking.wisata'])
            ->orderByDesc('id')
            ->limit(4)
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Ringkasan dashboard admin.',
            'data' => [
                'total_revenue' => $totalRevenue,
                'active_reservations' => $activeReservations,
                'total_bookings' => $totalBookings,
                'total_villas' => $totalVillas,
                'total_hotels' => $totalVillas,
                'total_wisata' => $totalWisata,
                'total_users' => $totalUsers,
                'total_partners' => $totalPartners,
                'pending_partners' => $pendingPartners,
                'pending_hotels' => $pendingHotels,
                'total_rooms' => Room::count(),
                'average_rating' => $averageRating,
                'review_count' => $reviewCount,
                'monthly_series' => $monthlySeries,
                'property_performance' => $propertyPerformance,
                'occupancy_calendar' => [
                    'days' => $days,
                    'rows' => $occupancyCalendar,
                ],
                'recent_bookings' => $recentBookings,
                'active_vouchers' => $activeVouchers,
                'recent_reviews' => $recentReviews,
            ],
        ]);
    }

    public function reports()
    {
        $paidTotal = (float) Payment::where('status', 'paid')->sum('amount');
        $villaRevenue = (float) Booking::where('item_type', 'villa')
            ->whereIn('status', ['paid', 'confirmed', 'checked_in', 'completed'])
            ->sum('total_price');
        $wisataRevenue = (float) Booking::where('item_type', 'wisata')
            ->whereIn('status', ['paid', 'confirmed', 'checked_in', 'completed'])
            ->sum('total_price');

        $statusBreakdown = Booking::select('status', DB::raw('COUNT(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status');

        $topVillas = Hotel::with('rooms')->get()->map(function (Hotel $hotel) {
            $roomIds = $hotel->rooms->pluck('id')->all();
            $bookings = empty($roomIds)
                ? collect()
                : Booking::whereIn('room_id', $roomIds)->get();

            return [
                'name' => $hotel->name,
                'city' => $hotel->city,
                'total_bookings' => $bookings->count(),
                'paid_revenue' => (float) $bookings->whereIn('status', ['paid', 'confirmed', 'checked_in', 'completed'])->sum('total_price'),
            ];
        })->sortByDesc('paid_revenue')->values();

        return response()->json([
            'success' => true,
            'message' => 'Laporan transaksi TripStay.',
            'data' => [
                'total_paid_revenue' => $paidTotal,
                'villa_revenue' => $villaRevenue,
                'wisata_revenue' => $wisataRevenue,
                'status_breakdown' => $statusBreakdown,
                'top_villas' => $topVillas,
            ],
        ]);
    }

    public function users()
    {
        $users = User::with(['role', 'customer', 'partner'])
            ->orderByDesc('id')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar pengguna.',
            'data' => $users,
        ]);
    }

    public function toggleUserStatus(int $id)
    {
        $user = User::with('role')->findOrFail($id);
        $user->status = $user->status === 'active' ? 'suspended' : 'active';
        $user->save();

        return response()->json([
            'success' => true,
            'message' => 'Status user diperbarui.',
            'data' => $user,
        ]);
    }

    public function partners(Request $request)
    {
        $query = Partner::with('user')->orderByDesc('id');

        if ($request->filled('verify_status')) {
            $query->where('verify_status', $request->query('verify_status'));
        }

        return response()->json([
            'success' => true,
            'message' => 'Daftar mitra.',
            'data' => $query->get(),
        ]);
    }

    public function verifyPartner(Request $request, int $id)
    {
        $data = $request->validate([
            'verify_status' => 'required|in:verified,rejected',
        ]);

        $partner = Partner::findOrFail($id);
        $partner->update([
            'verify_status' => $data['verify_status'],
            'verified_by_admin_id' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Status mitra diperbarui.',
            'data' => $partner->fresh('user'),
        ]);
    }

    public function hotels(Request $request)
    {
        $query = Hotel::with(['partner', 'rooms', 'photos', 'facilities'])->orderByDesc('id');

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        return response()->json([
            'success' => true,
            'message' => 'Daftar hotel dan villa.',
            'data' => $query->get(),
        ]);
    }

    public function verifyHotel(Request $request, int $id)
    {
        $data = $request->validate([
            'status' => 'required|in:active,rejected',
        ]);

        $hotel = Hotel::findOrFail($id);
        $hotel->update([
            'status' => $data['status'],
            'verified_by_admin_id' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Status properti diperbarui.',
            'data' => $hotel->fresh(['partner', 'rooms', 'photos', 'facilities']),
        ]);
    }

    public function storeHotel(Request $request)
    {
        $data = $request->validate([
            'partner_id' => 'nullable|exists:partners,id',
            'name' => 'required|string|max:150',
            'property_type' => 'sometimes|in:villa,hotel',
            'description' => 'nullable|string',
            'address' => 'required|string',
            'city' => 'required|string|max:100',
            'region' => 'nullable|string|max:100',
            'bedrooms' => 'sometimes|integer|min:1',
            'max_guests' => 'sometimes|integer|min:1',
            'featured' => 'sometimes|boolean',
            'base_price' => 'nullable|numeric|gt:0',
            'image_url' => 'nullable|string|max:255',
            'facilities' => 'nullable|array',
        ]);

        $partnerId = $data['partner_id'] ?? Partner::value('id');
        if (!$partnerId) {
            return response()->json([
                'success' => false,
                'message' => 'Belum ada mitra terdaftar.',
            ], 422);
        }

        $hotel = DB::transaction(function () use ($data, $partnerId, $request) {
            $hotel = Hotel::create([
                'partner_id' => $partnerId,
                'slug' => Str::slug($data['name']) . '-' . Str::lower(Str::random(4)),
                'property_type' => $data['property_type'] ?? 'villa',
                'name' => $data['name'],
                'description' => $data['description'] ?? '',
                'address' => $data['address'],
                'city' => $data['city'],
                'region' => $data['region'] ?? 'Jawa Barat',
                'bedrooms' => $data['bedrooms'] ?? 2,
                'max_guests' => $data['max_guests'] ?? 4,
                'featured' => $data['featured'] ?? false,
                'status' => 'active',
                'verified_by_admin_id' => $request->user()->id,
            ]);

            HotelPhoto::create([
                'hotel_id' => $hotel->id,
                'photo_url' => $data['image_url'] ?? '/images/villa-sunset.jpg',
                'is_primary' => true,
            ]);

            Room::create([
                'hotel_id' => $hotel->id,
                'room_name' => 'Unit Utama ' . Str::limit($data['name'], 60, ''),
                'room_type' => 'Entire Villa',
                'base_price' => $data['base_price'] ?? 1500000,
                'capacity' => $data['max_guests'] ?? 4,
            ]);

            if (!empty($data['facilities'])) {
                $facilityIds = [];
                foreach ($data['facilities'] as $facName) {
                    $fac = Facility::firstOrCreate(
                        ['name' => trim((string) $facName)],
                        ['type' => 'Umum']
                    );
                    $facilityIds[] = $fac->id;
                }
                $hotel->facilities()->sync($facilityIds);
            }

            return $hotel;
        });

        return response()->json([
            'success' => true,
            'message' => 'Properti villa berhasil ditambahkan.',
            'data' => $hotel->load(['partner', 'rooms', 'photos', 'facilities']),
        ], 201);
    }

    public function updateHotel(Request $request, int $id)
    {
        $hotel = Hotel::with(['rooms', 'photos'])->findOrFail($id);

        $data = $request->validate([
            'name' => 'sometimes|required|string|max:150',
            'property_type' => 'sometimes|in:villa,hotel',
            'description' => 'nullable|string',
            'address' => 'sometimes|required|string',
            'city' => 'sometimes|required|string|max:100',
            'region' => 'nullable|string|max:100',
            'bedrooms' => 'sometimes|integer|min:1',
            'max_guests' => 'sometimes|integer|min:1',
            'featured' => 'sometimes|boolean',
            'status' => 'sometimes|in:pending,active,inactive,rejected',
            'base_price' => 'nullable|numeric|gt:0',
            'image_url' => 'nullable|string|max:255',
            'facilities' => 'nullable|array',
        ]);

        DB::transaction(function () use ($hotel, $data) {
            $hotelFields = collect($data)->except(['base_price', 'image_url', 'facilities'])->toArray();
            if (!empty($hotelFields)) {
                $hotel->update($hotelFields);
            }

            if (isset($data['base_price'])) {
                $firstRoom = $hotel->rooms()->orderBy('base_price')->first();
                if ($firstRoom) {
                    $firstRoom->update([
                        'base_price' => $data['base_price'],
                        'capacity' => $data['max_guests'] ?? $firstRoom->capacity,
                    ]);
                } else {
                    Room::create([
                        'hotel_id' => $hotel->id,
                        'room_name' => 'Unit Utama ' . Str::limit($hotel->name, 60, ''),
                        'room_type' => 'Entire Villa',
                        'base_price' => $data['base_price'],
                        'capacity' => $data['max_guests'] ?? $hotel->max_guests,
                    ]);
                }
            }

            if (!empty($data['image_url'])) {
                $primary = $hotel->photos()->where('is_primary', true)->first();
                if ($primary) {
                    $primary->update(['photo_url' => $data['image_url']]);
                } else {
                    HotelPhoto::create([
                        'hotel_id' => $hotel->id,
                        'photo_url' => $data['image_url'],
                        'is_primary' => true,
                    ]);
                }
            }

            if (array_key_exists('facilities', $data) && is_array($data['facilities'])) {
                $facilityIds = [];
                foreach ($data['facilities'] as $facName) {
                    $fac = Facility::firstOrCreate(
                        ['name' => trim((string) $facName)],
                        ['type' => 'Umum']
                    );
                    $facilityIds[] = $fac->id;
                }
                $hotel->facilities()->sync($facilityIds);
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'Properti villa berhasil diperbarui.',
            'data' => $hotel->fresh(['partner', 'rooms', 'photos', 'facilities']),
        ]);
    }

    public function destroyHotel(int $id)
    {
        $hotel = Hotel::with('rooms')->findOrFail($id);
        $roomIds = $hotel->rooms->pluck('id')->all();
        if (!empty($roomIds) && Booking::whereIn('room_id', $roomIds)->exists()) {
            $hotel->update(['status' => 'inactive']);
            return response()->json([
                'success' => true,
                'message' => 'Properti dinonaktifkan karena sudah memiliki riwayat reservasi.',
            ]);
        }

        $hotel->delete();

        return response()->json([
            'success' => true,
            'message' => 'Properti villa dihapus.',
        ]);
    }

    public function storeRoom(Request $request, int $hotelId)
    {
        Hotel::findOrFail($hotelId);

        $data = $request->validate([
            'room_name' => 'required|string|max:100',
            'room_type' => 'required|string|max:50',
            'base_price' => 'required|numeric|gt:0',
            'capacity' => 'required|integer|min:1',
        ]);

        $data['hotel_id'] = $hotelId;
        $room = Room::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Unit kamar ditambahkan.',
            'data' => $room,
        ], 201);
    }

    public function updateRoom(Request $request, int $id)
    {
        $room = Room::findOrFail($id);

        $data = $request->validate([
            'room_name' => 'sometimes|required|string|max:100',
            'room_type' => 'sometimes|required|string|max:50',
            'base_price' => 'sometimes|required|numeric|gt:0',
            'capacity' => 'sometimes|required|integer|min:1',
        ]);

        $room->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Unit kamar diperbarui.',
            'data' => $room,
        ]);
    }

    public function destroyRoom(int $id)
    {
        Room::findOrFail($id)->delete();

        return response()->json([
            'success' => true,
            'message' => 'Unit kamar dihapus.',
        ]);
    }
}
