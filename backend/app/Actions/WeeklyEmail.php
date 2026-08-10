<?php
namespace App\Actions;

use App\Mail\WeeklyRecommendationsMail;
use App\Models\User;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class WeeklyEmail
{
    public function __construct(
        private readonly GameRecommendations $recommender
    ) {}

    public function execute(): void
    {
        User::where('email_subscribed', true)
            ->cursor()
            ->each(function (User $user) {
                if (!$user->unsubscribe_token) {
                    $user->update(['unsubscribe_token' => Str::random(40)]);
                }

                $recommendations = $this->recommender->execute($user, limit: 5);

                if (empty($recommendations)) {
                    return;
                }

                $unsubscribeUrl = url("/api/recommendations/unsubscribe/{$user->unsubscribe_token}");

                Mail::to($user->email)
                    ->send(new WeeklyRecommendationsMail($user, $recommendations, $unsubscribeUrl));
            });
    }
}