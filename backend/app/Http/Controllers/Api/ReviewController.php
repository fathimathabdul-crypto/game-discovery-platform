<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Review;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index($gameId)
    {
        $reviews = Review::with('user')
            ->where('game_id', $gameId)
            ->latest()
            ->get();

        return response()->json($reviews);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'game_id' => 'required|exists:games,id',
            'rating'  => 'required|integer|min:1|max:10',
            'comment' => 'required|string'
        ]);

        $validated['user_id'] = $request->user()->id;

        $review = Review::create($validated);

        return response()->json($review->load('user'));
    }

    public function update(Request $request, $id)
    {
        $review = Review::findOrFail($id);

        if ($review->user_id !== $request->user()->id) {
            abort(403);
        }

        $review->update($request->only('rating', 'comment'));

        return response()->json($review->load('user'));
    }

    public function destroy(Request $request, $id)
    {
        $review = Review::findOrFail($id);

        if ($review->user_id !== $request->user()->id) {
            abort(403);
        }

        $review->delete();

        return response()->json(['message' => 'Deleted']);
    }
}