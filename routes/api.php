<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\GoogleAuthController;
use App\Http\Controllers\ProductController;

use App\Http\Controllers\CommentController;
// Public routes
Route::get('/auth/google/redirect', [GoogleAuthController::class, 'handleOneTap']);
Route::get('/auth/google/callback', [GoogleAuthController::class, 'handleAuthCode']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [GoogleAuthController::class, 'me']);
    Route::post('/logout', [GoogleAuthController::class, 'logout']);
});

// Route::middleware('auth:sanctum')->group(function () {
//     Route::apiResource('products', ProductController::class);
// });
// Product  router need
Route::apiResource('products', ProductController::class);
Route::post('products/{product}', [ProductController::class, 'update']);
// comments crud
Route::apiResource('comments', CommentController::class);