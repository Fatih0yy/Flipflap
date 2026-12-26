<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CreatorMediaController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\UserCollectionController;
use Illuminate\Support\Facades\Route;

// Public: autentikasi awal dan katalog media.
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::get('/media', [MediaController::class, 'index']);
Route::get('/media/{media}', [MediaController::class, 'show']);

// Protected: semua pengguna yang sudah memiliki JWT.
Route::middleware('auth:api')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::get('/users/{user}/collection', [UserCollectionController::class, 'show']);
    Route::post('/users/{user}/collection/{media}', [UserCollectionController::class, 'attach']);
    Route::delete('/users/{user}/collection/{media}', [UserCollectionController::class, 'detach']);

    // Creator Studio: hanya role creator.
    Route::middleware('role:creator')->prefix('creator')->group(function () {
        Route::post('/media', [CreatorMediaController::class, 'store']);
        Route::put('/media/{media}', [CreatorMediaController::class, 'update']);
        Route::post('/media/{media}', [CreatorMediaController::class, 'update']); // multipart/form-data + _method=PUT
        Route::delete('/media/{media}', [CreatorMediaController::class, 'destroy']);
    });
});
