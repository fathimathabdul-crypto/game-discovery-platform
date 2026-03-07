<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Game;
use Illuminate\Http\Request;

class FavoriteController extends Controller
{
    public function index(Request $request)
    {
        $favorites = $request->user()
            ->favorites()
            ->with(['platform', 'genres'])
            ->get();

        return response()->json($favorites);
    }

    public function store(Request $request, Game $game)
    {
        $request->user()->favorites()->syncWithoutDetaching([$game->id]);
        return response()->json(['message' => 'Added to favorites']);
    }

    public function destroy(Request $request, Game $game)
    {
        $request->user()->favorites()->detach($game->id);
        return response()->json(['message' => 'Removed from favorites']);
    }
}