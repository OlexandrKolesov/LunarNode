<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Item;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\View\View;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ItemController extends Controller
{
    public function index(Request $request): View
    {
        $search = $request->string('q')->trim()->toString();
        $categoryId = $request->integer('category_id');
        $fromRaw = $request->string('from')->trim()->toString();
        $toRaw = $request->string('to')->trim()->toString();

        $query = Item::query()
            ->published()
            ->with(['category', 'activeApplications.user'])
            ->withCount('activeApplications');

        if ($search !== '') {
            $query->where(function ($sub) use ($search) {
                $sub->where('title', 'like', '%'.$search.'%')
                    ->orWhere('description', 'like', '%'.$search.'%');
            });
        }

        if ($categoryId > 0) {
            $query->where('category_id', $categoryId);
        }

        $fromDate = $this->parseFilterDate($fromRaw);
        if ($fromDate !== null) {
            $query->where('starts_at', '>=', $fromDate->copy()->startOfDay());
        }

        $toDate = $this->parseFilterDate($toRaw);
        if ($toDate !== null) {
            $query->where('starts_at', '<=', $toDate->copy()->endOfDay());
        }

        $items = $query
            ->orderBy('starts_at')
            ->paginate(12)
            ->withQueryString();

        return view('items.index', [
            'items' => $items,
            'categories' => Category::query()->orderBy('name')->get(),
            'filters' => [
                'q' => $search,
                'category_id' => $categoryId > 0 ? (string) $categoryId : '',
                'from' => $fromDate?->format('Y-m-d') ?? '',
                'to' => $toDate?->format('Y-m-d') ?? '',
            ],
        ]);
    }

    private function parseFilterDate(string $value): ?Carbon
    {
        if ($value === '') {
            return null;
        }

        try {
            $parsed = Carbon::createFromFormat('Y-m-d', $value);

            return $parsed !== false && $parsed->format('Y-m-d') === $value ? $parsed : null;
        } catch (\Throwable) {
            return null;
        }
    }

    public function show(Item $item): View
    {
        abort_unless($item->status === 'published' || (auth()->user()?->isAdmin() ?? false), 404);

        $item->load(['category', 'creator'])->loadCount('activeApplications');

        $user = auth()->user();
        $hasAccess = $user !== null && ($user->isAdmin() || $item->hasActiveApplicationBy($user));
        $userApplication = $user
            ? $item->applications()->where('user_id', $user->id)->first()
            : null;

        return view('items.show', [
            'item' => $item,
            'hasAccess' => $hasAccess,
            'userApplication' => $userApplication,
        ]);
    }

    public function downloadConfig(Item $item): StreamedResponse
    {
        $user = auth()->user();
        abort_unless(
            $user !== null && ($user->isAdmin() || $item->hasActiveApplicationBy($user)),
            403
        );

        $filename = 'lunarnode-session-'.$item->id.'.cfg';
        $payload = implode("\n", [
            '# LunarNode session configuration',
            '# Author: Колесов Олександр Юрійович',
            'SESSION_ID='.$item->id,
            'TITLE='.$item->title,
            'STARTS_AT='.$item->starts_at->toIso8601String(),
            'ENDS_AT='.$item->ends_at->toIso8601String(),
            'SDR_HOST=sdr.lunarnode.local',
            'SDR_PORT=5555',
            'SDR_PROTOCOL=rtl_tcp',
            'CENTER_FREQ_MHZ=1296.100',
            'SAMPLE_RATE=2400000',
            'MODE=JT65',
            'DOPPLER_PROFILE=eme_kyiv',
            'STATION_LAT=50.4501',
            'STATION_LON=30.5234',
        ]);

        return response()->streamDownload(function () use ($payload) {
            echo $payload;
        }, $filename, [
            'Content-Type' => 'text/plain; charset=UTF-8',
        ]);
    }
}
