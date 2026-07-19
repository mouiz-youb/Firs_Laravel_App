<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\TaskController;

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
