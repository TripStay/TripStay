<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\HotelController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\RoomController;
use App\Http\Controllers\Api\VoucherController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user()->load('customer');
});

Route::prefix('v1')->group(function () {
    // Public Auth
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login']);

    // Public Catalog
    Route::get('/hotels', [HotelController::class, 'index']);
    Route::get('/hotels/{id}', [HotelController::class, 'show']);

    Route::get('/rooms', [RoomController::class, 'index']);
    Route::get('/rooms/{id}', [RoomController::class, 'show']);
    Route::get('/rooms/{id}/availability', [RoomController::class, 'checkAvailability']);

    Route::get('/vouchers', [VoucherController::class, 'index']);
    Route::get('/vouchers/{id}', [VoucherController::class, 'show']);
    Route::post('/vouchers/validate', [VoucherController::class, 'validateCode']);

    Route::get('/reviews', [ReviewController::class, 'index']);

    // Authenticated Customer & Admin Routes
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::put('/auth/profile', [AuthController::class, 'updateProfile']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        // Booking
        Route::get('/bookings', [BookingController::class, 'index']);
        Route::post('/bookings', [BookingController::class, 'store']);
        Route::get('/bookings/{id}', [BookingController::class, 'show']);
        Route::patch('/bookings/{id}/cancel', [BookingController::class, 'cancel']);

        // Payment
        Route::get('/payments', [PaymentController::class, 'index']);
        Route::post('/payments/pay', [PaymentController::class, 'pay']);
        Route::get('/payments/{booking_id}', [PaymentController::class, 'showByBooking']);

        // Review
        Route::post('/reviews', [ReviewController::class, 'store']);
        Route::delete('/reviews/{id}', [ReviewController::class, 'destroy']);

        // Admin-only Management Routes
        Route::middleware('admin')->group(function () {
            Route::post('/hotels', [HotelController::class, 'store']);
            Route::put('/hotels/{id}', [HotelController::class, 'update']);
            Route::delete('/hotels/{id}', [HotelController::class, 'destroy']);

            Route::post('/rooms', [RoomController::class, 'store']);
            Route::put('/rooms/{id}', [RoomController::class, 'update']);
            Route::delete('/rooms/{id}', [RoomController::class, 'destroy']);

            Route::get('/customers', [CustomerController::class, 'index']);
            Route::post('/customers', [CustomerController::class, 'store']);
            Route::get('/customers/{id}', [CustomerController::class, 'show']);
            Route::put('/customers/{id}', [CustomerController::class, 'update']);
            Route::delete('/customers/{id}', [CustomerController::class, 'destroy']);

            Route::post('/vouchers', [VoucherController::class, 'store']);
            Route::put('/vouchers/{id}', [VoucherController::class, 'update']);
            Route::delete('/vouchers/{id}', [VoucherController::class, 'destroy']);

            Route::patch('/bookings/{id}/status', [BookingController::class, 'updateStatus']);
        });
    });
});
