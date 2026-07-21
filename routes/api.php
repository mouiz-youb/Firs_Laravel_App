<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\GoogleAuthController;

Route::post('/auth/google/callback', [GoogleAuthController::class, 'handleCallback']);