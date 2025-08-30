<?php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

Route::prefix('api')->middleware(['web'])->group(function () {
    // CSRF cookie: GET /sanctum/csrf-cookie è esposto da Sanctum (già sotto web)
    Route::post('/login',  [AuthController::class, 'login'])->middleware('throttle:login');
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user',    [AuthController::class, 'user'])->middleware('auth:sanctum');
});
