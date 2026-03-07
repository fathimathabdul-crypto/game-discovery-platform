<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Http;
use App\Models\Game;
use App\Models\Genre;
use App\Models\Platform;

class RawgSeeder extends Seeder
{
    public function run(): void
    {
        $apiKey = '48ad04e718c749c1a9cb24bfbf2d93ff';
        $totalPages = 5;

        for ($page = 1; $page <= $totalPages; $page++) {

            $this->command->info("Fetching page $page...");

            try {
                $response = Http::timeout(60)->retry(3, 3000)->get('https://api.rawg.io/api/games', [
                    'key'       => $apiKey,
                    'page'      => $page,
                    'page_size' => 20,
                ]);

                if (!$response->ok()) {
                    $this->command->error("Failed to fetch page $page, skipping...");
                    continue;
                }
            } catch (\Exception $e) {
                $this->command->error("Error on page $page: {$e->getMessage()}, skipping...");
                continue;
            }

            $games = $response->json('results');

            foreach ($games as $gameData) {

                // --- FETCH FULL GAME DETAILS FOR DESCRIPTION ---
                $description = 'No description available.';
                try {
                    $detailResponse = Http::timeout(60)->retry(3, 3000)->get("https://api.rawg.io/api/games/{$gameData['slug']}", [
                        'key' => $apiKey,
                    ]);

                    if ($detailResponse->ok()) {
                        $description = $detailResponse->json('description_raw') ?? 'No description available.';
                    }
                } catch (\Exception $e) {
                    $this->command->warn("Could not fetch description for {$gameData['name']}, using default.");
                }

                // --- PLATFORM ---
                $platformName = $gameData['platforms'][0]['platform']['name'] ?? 'Unknown';
                $platform = Platform::firstOrCreate(['name' => $platformName]);

                // --- GAME ---
                $game = Game::updateOrCreate(
                    ['title' => $gameData['name']],
                    [
                        'description'  => $description,
                        'release_date' => $gameData['released'] ?? null,
                        'rating'       => $gameData['rating'] ?? 0,
                        'cover_image'  => $gameData['background_image'] ?? null,
                        'platform_id'  => $platform->id,
                        'user_id'      => null,
                    ]
                );

                // --- GENRES ---
                $genreIds = [];
                foreach ($gameData['genres'] ?? [] as $genreData) {
                    $genre = Genre::firstOrCreate(['name' => $genreData['name']]);
                    $genreIds[] = $genre->id;
                }
                $game->genres()->sync($genreIds);

                $this->command->info("Seeded: {$game->title}");
            }

            // Small delay between pages to avoid rate limiting
            sleep(1);
        }

        $this->command->info('All games seeded successfully!');
    }
}