Game Discovery Platform

A full-stack game discovery platform built with Laravel and Next.js, inspired by RAWG (https://rawg.io/).


Tech Stack

- Backend: Laravel + Laravel Sanctum
- Frontend: Next.js + TanStack Query + Axios
- Database: MySQL
- Styling: Tailwind CSS


Features

- Browse, search, and filter games by platform and genre
- User authentication (register, login, logout)
- Add, edit, and delete games (owner only)
- Save games to favorites
- Write, edit, and delete reviews
- Game detail page with cover image, genres, rating, and reviews
- User profile page with favorites list
- Paginated game list (8 per page)
- Games seeded from RAWG API


Prerequisites

- PHP 8.2+
- Composer
- Node.js 18+
- MySQL
- A RAWG API key (https://rawg.io/apidocs)


Setup Instructions

1. Clone the repository

git clone https://github.com/fathimathabdul-crypto/game-discovery-platform.git
cd game-discovery-platform


2. Backend Setup

cd backend
composer install
cp .env.example .env
php artisan key:generate

Open the .env file and update your database credentials:

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=game_platform
DB_USERNAME=root
DB_PASSWORD=your_password

Then run migrations and seed the database:

php artisan migrate
php artisan db:seed

Start the backend server:

php artisan serve


3. Frontend Setup

cd ../frontend
npm install

Create a .env.local file in the frontend folder and add:

NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api

Start the frontend server:

npm run dev


4. Access the app

Open http://localhost:3000 in your browser and register a new account.


API Endpoints

Authentication
- POST /api/register — Register a new user
- POST /api/login — Login
- POST /api/logout — Logout (requires auth)
- GET /api/user — Get logged in user (requires auth)

Games
- GET /api/games — List all games (requires auth)
- POST /api/games — Create a game (requires auth)
- GET /api/games/{id} — Get a single game (requires auth)
- PUT /api/games/{id} — Update a game (owner only)
- DELETE /api/games/{id} — Delete a game (owner only)

Platforms and Genres
- GET /api/platforms — List all platforms (requires auth)
- GET /api/genres — List all genres (requires auth)

Favorites
- GET /api/favorites — Get your favorites (requires auth)
- POST /api/favorites/{game} — Add to favorites (requires auth)
- DELETE /api/favorites/{game} — Remove from favorites (requires auth)

Reviews
- GET /api/games/{id}/reviews — Get reviews for a game
- POST /api/reviews — Write a review (requires auth)
- PUT /api/reviews/{id} — Edit a review (owner only)
- DELETE /api/reviews/{id} — Delete a review (owner only)