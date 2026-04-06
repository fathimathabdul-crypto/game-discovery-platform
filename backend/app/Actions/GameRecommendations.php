<?php
namespace App\Actions;

use App\Models\Game;
use App\Models\User;
use Illuminate\Support\Collection;

class GameRecommendations
{
    public function execute(User $user, int $limit = 10): array
    {
        $favoritedGames   = $user->favorites()->with('genres')->get();
        $favoritedGameIds = $favoritedGames->pluck('id')->toArray();

        $favoriteGenres = $favoritedGames
            ->flatMap(fn ($game) => $game->genres)
            ->pluck('name')
            ->countBy()
            ->sortDesc();

        $reviewGenres = $user->reviews()
            ->where('rating', '>=', 4)
            ->with('game.genres')
            ->get()
            ->flatMap(fn ($review) => $review->game?->genres ?? collect())
            ->pluck('name')
            ->countBy()
            ->sortDesc();

        $hasData = $favoriteGenres->isNotEmpty() || $reviewGenres->isNotEmpty();

        if (!$hasData) {
            return $this->coldStartRecommendations($favoritedGameIds, $limit);
        }

        $candidates = Game::whereNotIn('id', $favoritedGameIds)
            ->with(['genres', 'platform'])
            ->get();

        $scored = $candidates->map(function (Game $game) use ($favoriteGenres, $reviewGenres) {
            [$score, $reason] = $this->scoreGame($game, $favoriteGenres, $reviewGenres);
            return [
                'game'   => $game,
                'score'  => $score,
                'reason' => $reason,
            ];
        });

        return $scored
            ->sortByDesc('score')
            ->take($limit)
            ->values()
            ->toArray();
    }

    private function scoreGame(Game $game, Collection $favoriteGenres, Collection $reviewGenres): array
    {
        $score      = 0;
        $reasons    = [];
        $gameGenres = $game->genres->pluck('name');

        foreach ($gameGenres as $genre) {
            if ($favoriteGenres->has($genre)) {
                $score += 2 * $favoriteGenres->get($genre);
                $reasons[] = "Because you favorited {$genre} games";
            }
        }

        foreach ($gameGenres as $genre) {
            if ($reviewGenres->has($genre)) {
                $score += 3 * $reviewGenres->get($genre);
                $reasons[] = "Because you rated {$genre} games highly";
            }
        }

        $reason = !empty($reasons)
            ? implode(' · ', array_unique($reasons))
            : 'Recommended based on your activity';

        return [$score, $reason];
    }

    private function coldStartRecommendations(array $excludeIds, int $limit): array
    {
        $popular = Game::whereNotIn('id', $excludeIds)
            ->withCount(['favoritedBy as favorites_count', 'reviews'])
            ->orderByRaw('favorites_count * 2 + reviews_count DESC')
            ->with(['genres', 'platform'])
            ->take($limit)
            ->get();

        return $popular->map(fn (Game $game) => [
            'game'   => $game,
            'score'  => $game->favorites_count * 2 + $game->reviews_count,
            'reason' => 'Trending this week based on favorites and reviews',
        ])->toArray();
    }
}