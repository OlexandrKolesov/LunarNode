<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Item;
use App\Models\User;
use Illuminate\View\View;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DashboardController extends Controller
{
    public function index(): View
    {
        $stats = [
            'items_total' => Item::query()->count(),
            'items_published' => Item::query()->where('status', 'published')->count(),
            'users_total' => User::query()->count(),
            'applications_active' => Application::query()->where('status', 'active')->count(),
        ];

        $topItems = Item::query()
            ->with('category')
            ->withCount('activeApplications')
            ->orderByDesc('active_applications_count')
            ->limit(5)
            ->get();

        $items = Item::query()
            ->with('category')
            ->withCount('activeApplications')
            ->latest()
            ->get();

        return view('admin.dashboard', compact('stats', 'topItems', 'items'));
    }

    public function exportCsv(): StreamedResponse
    {
        $filename = 'lunarnode-sessions-'.now()->format('Ymd-His').'.csv';

        return response()->streamDownload(function () {
            $handle = fopen('php://output', 'w');
            fwrite($handle, "\xEF\xBB\xBF");
            fputcsv($handle, [
                'ID',
                'Title',
                'Category',
                'Starts At',
                'Ends At',
                'Capacity',
                'Active Applications',
                'Status',
            ], ';');

            Item::query()
                ->with('category')
                ->withCount('activeApplications')
                ->orderBy('id')
                ->chunk(100, function ($items) use ($handle) {
                    foreach ($items as $item) {
                        fputcsv($handle, [
                            $item->id,
                            $item->title,
                            $item->category?->name,
                            $item->starts_at->format('Y-m-d H:i'),
                            $item->ends_at->format('Y-m-d H:i'),
                            $item->capacity,
                            $item->active_applications_count,
                            $item->status,
                        ], ';');
                    }
                });

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
