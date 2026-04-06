<?php
namespace App\Http\Controllers;

use App\Actions\GameRecommendations;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RecommendationController extends Controller
{
    public function __construct(
        private readonly GameRecommendations $action
    ) {}

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $recommendations = $this->action->execute($user);

        $payload = array_map(fn ($item) => [
            'id'          => $item['game']->id,
            'title'       => $item['game']->title,
            'cover_image' => $item['game']->cover_image,
            'genres'      => $item['game']->genres->pluck('name'),
            'score'       => $item['score'],
            'reason'      => $item['reason'],
        ], $recommendations);

        return response()->json(['data' => $payload]);
    }

    public function unsubscribe(string $token): JsonResponse
    {
        $user = \App\Models\User::where('unsubscribe_token', $token)->firstOrFail();
        $user->update(['email_subscribed' => false]);

        return response()->json(['message' => 'You have been unsubscribed successfully.']);
    }
}