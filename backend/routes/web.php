<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'message' => 'ShipLite API',
        'version' => '1.0.0',
    ]);
});

// Test CORS endpoint
Route::options('/api/{any}', function () {
    return response('', 200);
})->where('any', '.*');
