<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'app' => 'FlipPlay Demo Modul 5',
        'message' => 'Laravel REST API is running.',
    ]);
});
