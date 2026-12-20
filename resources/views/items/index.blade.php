@extends('layouts.app')

@section('title', 'Session Log DataBase')

@section('content')
<section class="mx-auto max-w-7xl px-4 py-8">
    <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
            <h1 class="text-2xl font-semibold tracking-[0.08em] text-white">Session Log DataBase</h1>
            <p class="mt-1 text-sm text-[var(--color-dsn-muted)]">Журнал опублікованих наукових сеансів станції LunarNode</p>
        </div>
        <div class="telemetry text-[11px] tracking-[0.14em] uppercase text-[var(--color-dsn-muted)]">
            Всього записів: <span class="text-white">{{ $items->total() }}</span>
        </div>
    </div>

    <form method="GET" action="{{ route('items.index') }}" class="panel mb-6 grid gap-3 p-4 md:grid-cols-6">
        <div class="md:col-span-2">
            <label for="filter-q" class="mb-1 block telemetry text-[10px] tracking-[0.14em] uppercase text-[var(--color-dsn-muted)]">Пошук</label>
            <input id="filter-q" type="search" name="q" value="{{ $filters['q'] ?? '' }}" placeholder="Назва або опис сеансу" class="input-dark">
        </div>
        <div class="md:col-span-2">
            <label for="filter-category" class="mb-1 block telemetry text-[10px] tracking-[0.14em] uppercase text-[var(--color-dsn-muted)]">Категорія</label>
            <select id="filter-category" name="category_id" class="input-dark">
                <option value="">Усі категорії</option>
                @foreach ($categories as $category)
                    <option value="{{ $category->id }}" @selected(($filters['category_id'] ?? '') === (string) $category->id)>{{ $category->name }}</option>
                @endforeach
            </select>
        </div>
        <div>
            <label for="filter-from" class="mb-1 block telemetry text-[10px] tracking-[0.14em] uppercase text-[var(--color-dsn-muted)]">Дата від</label>
            <input id="filter-from" type="date" name="from" value="{{ $filters['from'] ?? '' }}" class="input-dark">
        </div>
        <div>
            <label for="filter-to" class="mb-1 block telemetry text-[10px] tracking-[0.14em] uppercase text-[var(--color-dsn-muted)]">Дата до</label>
            <input id="filter-to" type="date" name="to" value="{{ $filters['to'] ?? '' }}" class="input-dark">
        </div>
        <div class="flex flex-wrap items-center gap-3 pt-1 md:col-span-6">
            <button class="btn-primary cursor-pointer" type="submit">Фільтрувати</button>
            <a href="{{ route('items.index') }}" class="btn-ghost">Скинути фільтри</a>
        </div>
    </form>

    <div class="panel overflow-hidden">
        <div class="overflow-x-auto">
            <table class="w-full min-w-[920px] border-collapse text-left text-sm">
                <thead>
                    <tr class="border-b border-[var(--color-dsn-line)] bg-black/50 telemetry text-[10px] tracking-[0.16em] uppercase text-[var(--color-dsn-muted)]">
                        <th class="px-4 py-3 font-semibold">ID</th>
                        <th class="px-4 py-3 font-semibold">Науковий сеанс</th>
                        <th class="px-4 py-3 font-semibold">Часове вікно (UTC)</th>
                        <th class="px-4 py-3 font-semibold">Учасники / Оператори</th>
                        <th class="px-4 py-3 font-semibold">Слоти</th>
                        <th class="px-4 py-3 font-semibold">Статус</th>
                        <th class="px-4 py-3 text-right font-semibold">Дія</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-[var(--color-dsn-line)]">
                    @forelse ($items as $item)
                        @php
                            $operators = $item->activeApplications
                                ->map(fn ($app) => $app->user?->name)
                                ->filter()
                                ->values();
                            $status = $item->slotStatus();
                        @endphp
                        <tr class="transition hover:bg-white/[0.03]">
                            <td class="px-4 py-3.5 align-top telemetry text-xs text-[var(--color-dsn-muted)] whitespace-nowrap">
                                #{{ str_pad((string) $item->id, 3, '0', STR_PAD_LEFT) }}
                            </td>
                            <td class="px-4 py-3.5 align-top">
                                <div class="font-medium text-white">{{ $item->title }}</div>
                                <div class="mt-0.5 telemetry text-[10px] tracking-[0.12em] uppercase text-[var(--color-dsn-muted)]">
                                    {{ $item->category?->name ?? '—' }}
                                </div>
                            </td>
                            <td class="px-4 py-3.5 align-top telemetry text-xs text-[var(--color-dsn-text)] whitespace-nowrap">
                                <div>{{ $item->starts_at->format('Y-m-d H:i') }}</div>
                                <div class="text-[11px] text-[var(--color-dsn-muted)]">— {{ $item->ends_at->format('Y-m-d H:i') }}</div>
                            </td>
                            <td class="px-4 py-3.5 align-top text-xs">
                                @if ($operators->isNotEmpty())
                                    <div class="flex flex-wrap gap-1.5">
                                        @foreach ($operators as $operatorName)
                                            <span class="border border-[var(--color-dsn-line)] bg-black/40 px-2 py-0.5 text-[11px] text-[var(--color-dsn-text)]">
                                                {{ $operatorName }}
                                            </span>
                                        @endforeach
                                    </div>
                                @else
                                    <span class="text-[var(--color-dsn-muted)]">Очікує операторів</span>
                                @endif
                            </td>
                            <td class="px-4 py-3.5 align-top telemetry text-xs text-[var(--color-dsn-text)] whitespace-nowrap">
                                {{ $item->active_applications_count }} / {{ $item->capacity }}
                            </td>
                            <td class="px-4 py-3.5 align-top whitespace-nowrap">
                                <span class="status-badge">
                                    <span class="led {{ $status === 'ДОСТУПНО' ? 'led-ok' : 'led-off' }}"></span>
                                    <span>{{ $status }}</span>
                                </span>
                            </td>
                            <td class="px-4 py-3.5 text-right align-top whitespace-nowrap">
                                <a href="{{ route('items.show', $item) }}" class="btn-ghost !px-3 !py-1.5 !text-[10px]">
                                    Відкрити сеанс
                                </a>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="7" class="px-4 py-10 text-center text-sm text-[var(--color-dsn-muted)]">
                                Сеансів за цими фільтрами не знайдено.
                            </td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>

    <div class="mt-6">
        {{ $items->links() }}
    </div>
</section>
@endsection
