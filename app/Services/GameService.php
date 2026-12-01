<?php

namespace App\Services;

use App\Models\Category;
use App\Models\Game;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class GameService
{
    public function getFilteredGames(array $filters): LengthAwarePaginator
    {
        $query = Game::query();

        if (!empty($filters['search'])) {
            $query->where('title', 'like', '%' . $filters['search'] . '%');
        }

        if (!empty($filters['categories']) && is_array($filters['categories'])) {
            $query->whereHas('categories', function ($q) use ($filters) {
                $q->whereIn('categories.id', $filters['categories']);
            });
        }

        if (!empty($filters['difficulty']) && is_array($filters['difficulty'])) {
            $query->whereIn('difficulty', $filters['difficulty']);
        }

        if (!empty($filters['age'])) {
            $query->where('min_age', '<=', (int) $filters['age']);
        }

        if (!empty($filters['players_min']) && !empty($filters['players_max'])) {
            $min = (int) $filters['players_min'];
            $max = (int) $filters['players_max'];

            $query->where('min_players', '>=', $min)
                  ->where('max_players', '<=', $max);
        }

        $sort = $filters['sort'] ?? 'title';
        switch ($sort) {
            case 'difficulty':
                $query->orderByRaw("FIELD(difficulty, 'easy', 'normal', 'hard')");
                break;

            case 'duration':
                $query->orderBy('duration_minutes', 'asc');
                break;

            case 'age':
                $query->orderBy('min_age', 'asc');
                break;

            case 'title':
            default:
                $query->orderBy('title', 'asc');
                break;
        }

        return $query->paginate(6);
    }

    public function getAllCategories()
    {
        return Category::all();
    }

    public function show(int $id): Game
    {
        return Game::with('categories')->findOrFail($id);
    }

    public function random(): ?Game
    {
        return Game::inRandomOrder()->first();
    }
}