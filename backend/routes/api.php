<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookingController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user()->load('customer');
});

Route::prefix('v1')->group(function () {
    Route::post('/auth/login', [AuthController::class, 'login']);
    Route::middleware('auth:sanctum')->post('/auth/logout', [AuthController::class, 'logout']);

    Route::middleware(['auth:sanctum', 'role:Admin,Super_Admin'])
        ->prefix('admin')
        ->group(function () {
            Route::get('/dashboard', [AdminController::class, 'dashboard']);

            Route::get('/users', [AdminController::class, 'users']);
            Route::patch('/users/{id}/status', [AdminController::class, 'toggleUserStatus']);

            Route::get('/partners', [AdminController::class, 'partners']);
            Route::patch('/partners/{id}/verify', [AdminController::class, 'verifyPartner']);

            Route::get('/hotels', [AdminController::class, 'hotels']);
            Route::patch('/hotels/{id}/verify', [AdminController::class, 'verifyHotel']);
            Route::post('/hotels', [AdminController::class, 'storeHotel']);
            Route::put('/hotels/{id}', [AdminController::class, 'updateHotel']);
            Route::delete('/hotels/{id}', [AdminController::class, 'destroyHotel']);

            Route::post('/hotels/{hotelId}/rooms', [AdminController::class, 'storeRoom']);
            Route::put('/rooms/{id}', [AdminController::class, 'updateRoom']);
            Route::delete('/rooms/{id}', [AdminController::class, 'destroyRoom']);
        });

    Route::get('/bookings', [BookingController::class, 'index']);
    Route::post('/bookings', [BookingController::class, 'store']);
    Route::get('/bookings/{code}', [BookingController::class, 'show']);
});
