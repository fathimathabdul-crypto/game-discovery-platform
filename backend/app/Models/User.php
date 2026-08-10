<?php
namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'email_subscribed',
        'unsubscribe_token',
    ];

    protected $hidden = [
        'password',
    ];

    public function games()
    {
        return $this->hasMany(Game::class);
    }

    public function favorites()
    {
        return $this->belongsToMany(Game::class, 'favorites');
    }

    public function reviews()
    {
        return $this->hasMany(Review::class);
    }
}