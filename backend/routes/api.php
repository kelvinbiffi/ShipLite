<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\LabelController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);
    
    Route::get('/labels', [LabelController::class, 'index']);
    Route::post('/labels', [LabelController::class, 'store']);
    Route::get('/labels/{id}', [LabelController::class, 'show']);
    
    Route::get('/saved-addresses', [\App\Http\Controllers\SavedAddressController::class, 'index']);
    Route::post('/saved-addresses', [\App\Http\Controllers\SavedAddressController::class, 'store']);
    Route::put('/saved-addresses/{id}', [\App\Http\Controllers\SavedAddressController::class, 'update']);
    Route::delete('/saved-addresses/{id}', [\App\Http\Controllers\SavedAddressController::class, 'destroy']);
});

