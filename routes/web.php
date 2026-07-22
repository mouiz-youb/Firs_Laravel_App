<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\Auth\GoogleAuthController;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});
// Route::get("/hello" , function(){
//     return "hello work";
// });
Route::get("/hello" , function(){
    return Inertia::render("Hello" , [
        "msg"=>"Hello World from the Laravel Backend! 🌍"
    ]);
});
Route::resource('tasks', TaskController::class);
require __DIR__.'/settings.php';
// Public route for receiving the code from React

// Traditional OAuth flow (server-side)
Route::get('/auth/google/redirect', [GoogleAuthController::class, 'redirectToGoogle'])->name('google.redirect');
Route::get('/auth/google/callback', [GoogleAuthController::class, 'handleTraditionalCallback'])->name('google.callback');