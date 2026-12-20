<?php

namespace App\Http\Controllers;

use App\Models\Item;
use Illuminate\View\View;

class LiveController extends Controller
{
    public function index(): View
    {
        $upcoming = Item::query()
            ->published()
            ->with('category')
            ->withCount('activeApplications')
            ->where('starts_at', '>', now())
            ->orderBy('starts_at')
            ->limit(6)
            ->get();

        return view('live.index', [
            'upcoming' => $upcoming,
            'author' => 'Колесов Олександр Юрійович',
        ]);
    }
}
