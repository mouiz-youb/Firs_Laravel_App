<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\Auth\GoogleAuthController;
use App\Http\Controllers\ProductController;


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

// crud api with file upload <spatie & cloudinary >
// Browsing to http://localhost:8000/products loads the Inertia Page
// Route::middleware(['auth', 'verified'])->group(function () {
//     Route::get('/products', function () {
//         return Inertia::render('Products/Index');
//     })->name('products.index');
// });

Route::inertia('/products','Products/Index');
// public web route structure 
Route::inertia('/test','Test/Index');
// Route::inertia('/test','Test/Index');
// protected web route structure 
Route::inertia("/comments" , "Comments");