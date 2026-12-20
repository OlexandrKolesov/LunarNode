<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\View\View;

class DashboardController extends Controller
{
    public function index(Request $request): View
    {
        $applications = $request->user()
            ->applications()
            ->with(['item.category'])
            ->latest()
            ->get();

        return view('dashboard.index', [
            'user' => $request->user(),
            'applications' => $applications,
        ]);
    }
}
