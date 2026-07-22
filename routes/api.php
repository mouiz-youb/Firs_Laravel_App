<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\GoogleAuthController;

// Public routes
Route::get('/auth/google/redirect', [GoogleAuthController::class, 'handleOneTap']);
Route::get('/auth/google/callback', [GoogleAuthController::class, 'handleAuthCode']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [GoogleAuthController::class, 'me']);
    Route::post('/logout', [GoogleAuthController::class, 'logout']);
});