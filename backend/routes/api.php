<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookingController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::prefix('v1')->group(function () {
    // Login & Logout (keluarin token)
    Route::post('/auth/login', [AuthController::class, 'login']);
    Route::middleware('auth:sanctum')->post('/auth/logout', [AuthController::class, 'logout']);

    // Bagian Admin
    Route::middleware(['auth:sanctum', 'role:Admin,Super_Admin'])->prefix('admin')->group(function () {
        Route::get('/dashboard', [AdminController::class, 'dashboard']);

        // User & Customer
        Route::get('/users', [AdminController::class, 'users']);
        Route::patch('/users/{id}/status', [AdminController::class, 'toggleUserStatus']);

        // Verifikasi Partner (Mitra)
        Route::get('/partners', [AdminController::class, 'partners']);
        Route::patch('/partners/{id}/verify', [AdminController::class, 'verifyPartner']);

        // Kelola & Verifikasi Hotel/Villa
        Route::get('/hotels', [AdminController::class, 'hotels']);
        Route::patch('/hotels/{id}/verify', [AdminController::class, 'verifyHotel']);
        Route::post('/hotels', [AdminController::class, 'storeHotel']);
        Route::put('/hotels/{id}', [AdminController::class, 'updateHotel']);
        Route::delete('/hotels/{id}', [AdminController::class, 'destroyHotel']);

        // Kelola Kamar (Rooms)
        Route::post('/hotels/{hotelId}/rooms', [AdminController::class, 'storeRoom']);
        Route::put('/rooms/{id}', [AdminController::class, 'updateRoom']);
        Route::delete('/rooms/{id}', [AdminController::class, 'destroyRoom']);
    });

    // Booking (Backend 2)
    Route::get('/bookings', [BookingController::class, 'index']);
    Route::post('/bookings', [BookingController::class, 'store']);
    Route::get('/bookings/{code}', [BookingController::class, 'show']);
});
