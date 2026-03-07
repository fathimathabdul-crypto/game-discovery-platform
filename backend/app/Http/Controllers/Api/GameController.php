<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Game;
use Illuminate\Http\Request;

class GameController extends Controller
{

    // ALL USERS CAN VIEW ALL GAMES
    public function index(Request $request)
    {
        $query = Game::with(['platform', 'user']);

        if ($request->search) {
            $query->where('title', 'like', '%' . $request->search . '%');
        }

        if ($request->platform_id) {
            $query->where('platform_id', $request->platform_id);
        }

        if ($request->genre_id) {
            $query->whereHas('genres', function ($q) use ($request) {
                $q->where('genres.id', $request->genre_id);
            });
        }

        return $query->paginate(8);
    }

    // ONLY AUTHENTICATED USERS CAN CREATE
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title'       => 'required',
            'description' => 'required',
            'platform_id' => 'required|exists:platforms,id'
        ]);

        $validated['user_id'] = $request->user()->id;

        return Game::create($validated);
    }

    // ONLY OWNER CAN UPDATE
    public function update(Request $request, $id)
    {
        $game = Game::where('user_id', $request->user()->id)
            ->findOrFail($id);

        $validated = $request->validate([
            'title'       => 'required',
            'description' => 'required',
            'platform_id' => 'required|exists:platforms,id'
        ]);

        $game->update($validated);

        return $game;
    }

    // ONLY OWNER CAN DELETE
    public function destroy(Request $request, $id)
    {
        $game = Game::where('user_id', $request->user()->id)
            ->findOrFail($id);

        $game->delete();

        return response()->json(['message' => 'Deleted']);
    }

    // PUBLIC — anyone can view a single game
    public function show($id)
    {
        $game = Game::with(['platform', 'user', 'genres'])->findOrFail($id);
        return response()->json($game);
    }

    public function myGames(Request $request)
    {
        $games = Game::with(['platform'])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json($games);
    }
}