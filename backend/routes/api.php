<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\GameController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\PlatformController;
use App\Http\Controllers\Api\AuthController;
use Illuminate\Http\Request;
use App\Http\Controllers\Api\FavoriteController;
use App\Http\Controllers\Api\GenreController;
use App\Http\Controllers\RecommendationController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('/games/{gameId}/reviews', [ReviewController::class, 'index']);
Route::get('/genres', [GenreController::class, 'index']);

Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
    Route::post('/logout', [AuthController::class, 'logout']);

    // Platforms
    Route::apiResource('platforms', PlatformController::class);

    // Games
    Route::apiResource('games', GameController::class);
    Route::get('/my-games', [GameController::class, 'myGames']);

    // Reviews
    Route::apiResource('reviews', ReviewController::class)
        ->only(['store', 'update', 'destroy']);


    Route::get('/favorites', [FavoriteController::class, 'index']);
    Route::post('/favorites/{game}', [FavoriteController::class, 'store']);
    Route::delete('/favorites/{game}', [FavoriteController::class, 'destroy']);


    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/recommendations', [RecommendationController::class, 'index']);
    });

    Route::get('/recommendations/unsubscribe/{token}', [RecommendationController::class, 'unsubscribe']);
});
