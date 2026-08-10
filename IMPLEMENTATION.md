# Recommendation System
# Overview

The recommendation system suggests games to users based on their activity on the platform. Instead of machine learning it uses simple deterministic rules. if you've been saving action games or rating RPGs highly it will find other games in those genres and surface them for you.
Each recommendation comes with a short explanation so users always know why a game was suggested. If a user is brand new with no activity yet, the system falls back to showing whatever is trending across the whole platform.

# How scoring works

When a user requests recommendations, the system looks at two things:
Strategy 1 — Favorites: It looks at every game the user has saved and collects the genres. The more a genre appears in their favorites, the higher it scores.
Strategy 2 — Reviews:It looks at every game the user rated 4 or above and collects those genres too. This carries slightly more weight than favorites because a high rating is a stronger signal of genuine interest.
Both scores are added together per candidate game and the top results are returned. Games the user has already favorited are excluded.

# Reason strings

Every recommended game gets a plain English explanation generated automatically. For example:
- `Because you favorited Action games`
- `Because you rated RPG games highly`
- `Because you favorited Action games · Because you rated RPG games highly`
- `Trending this week based on favorites and reviews` 

# Cold start

If a user has no favorites and no highly rated reviews  there is nothing to base a recommendation on. in this case the system queries the most favorited and most reviewed games across the whole platform and returns those instead, with the reason `Trending this week based on favorites and reviews`.

# Sequence diagram
```mermaid
sequenceDiagram
    participant UI as UI (Next.js)
    participant C as Controller (RecommendationController)
    participant A as Action (GameRecommendations)
    participant DB as Database

    UI->>C: GET /api/recommendations (Bearer token)
    C->>A: execute(user)

    A->>DB: query user favorites with genres
    DB-->>A: favorited games + genre counts

    A->>DB: query user reviews with rating >= 4
    DB-->>A: highly-rated genres + counts

    alt user has favorites or reviews
        A->>DB: query candidate games excluding favorites
        DB-->>A: game list with genres
        Note over A: score each game using both strategies
        Note over A: build reason string per game
        Note over A: sort by score descending
    else cold start
        A->>DB: query top games by favorites + reviews count
        DB-->>A: popular games
        Note over A: reason = "Trending this week..."
    end

    A-->>C: sorted recommendations array
    C-->>UI: JSON { id, title, cover_image, genres, reason }
    Note over UI: renders RecommendedForYou component
    Note over UI: reason shown on card hover
```