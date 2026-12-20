@extends('layouts.app')

@section('title', 'Адмін-панель')

@section('content')
<section class="mx-auto max-w-7xl px-4 py-8">
    <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-2xl font-semibold text-white">Адмін-панель і статистика</h1>
        <div class="flex gap-2">
            <a href="{{ route('admin.items.create') }}" class="btn-primary">+ Створити сеанс</a>
            <a href="{{ route('admin.export.csv') }}" class="btn-ghost">Експорт CSV</a>
        </div>
    </div>

    <div class="grid gap-4 md:grid-cols-4">
        <div class="panel p-4"><div class="text-xs text-[var(--color-dsn-muted)]">Всього сеансів</div><div class="mt-2 text-2xl telemetry">{{ $stats['items_total'] }}</div></div>
        <div class="panel p-4"><div class="text-xs text-[var(--color-dsn-muted)]">Опублікованих</div><div class="mt-2 text-2xl telemetry">{{ $stats['items_published'] }}</div></div>
        <div class="panel p-4"><div class="text-xs text-[var(--color-dsn-muted)]">Користувачів</div><div class="mt-2 text-2xl telemetry">{{ $stats['users_total'] }}</div></div>
        <div class="panel p-4"><div class="text-xs text-[var(--color-dsn-muted)]">Активних заявок</div><div class="mt-2 text-2xl telemetry">{{ $stats['applications_active'] }}</div></div>
    </div>

    <h2 class="mt-8 mb-3 text-sm tracking-[0.16em] uppercase text-[var(--color-dsn-muted)]">Топ-5 найпопулярніших сеансів</h2>
    <div class="panel overflow-x-auto">
        <table class="w-full text-left text-sm">
            <thead class="border-b border-[var(--color-dsn-line)] text-[var(--color-dsn-muted)]">
                <tr>
                    <th class="px-4 py-3">Сеанс</th>
                    <th class="px-4 py-3">Категорія</th>
                    <th class="px-4 py-3">Активні заявки</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($topItems as $item)
                    <tr class="border-b border-[var(--color-dsn-line)]">
                        <td class="px-4 py-3">{{ $item->title }}</td>
                        <td class="px-4 py-3 text-[var(--color-dsn-muted)]">{{ $item->category?->name }}</td>
                        <td class="px-4 py-3 telemetry">{{ $item->active_applications_count }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>

    <h2 class="mt-8 mb-3 text-sm tracking-[0.16em] uppercase text-[var(--color-dsn-muted)]">Усі сеанси</h2>
    <div class="panel overflow-x-auto">
        <table class="w-full text-left text-sm">
            <thead class="border-b border-[var(--color-dsn-line)] text-[var(--color-dsn-muted)]">
                <tr>
                    <th class="px-4 py-3">ID</th>
                    <th class="px-4 py-3">Назва</th>
                    <th class="px-4 py-3">Статус</th>
                    <th class="px-4 py-3">Слоти</th>
                    <th class="px-4 py-3">Дії</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($items as $item)
                    <tr class="border-b border-[var(--color-dsn-line)]">
                        <td class="px-4 py-3 telemetry">{{ $item->id }}</td>
                        <td class="px-4 py-3">{{ $item->title }}</td>
                        <td class="px-4 py-3">{{ $item->status }}</td>
                        <td class="px-4 py-3 telemetry">{{ $item->active_applications_count }}/{{ $item->capacity }}</td>
                        <td class="px-4 py-3">
                            <div class="flex flex-wrap gap-2">
                                <a href="{{ route('admin.items.edit', $item) }}" class="btn-ghost !px-2 !py-1">Edit</a>
                                <a href="{{ route('admin.items.applications', $item) }}" class="btn-ghost !px-2 !py-1">Заявки</a>
                                <form method="POST" action="{{ route('admin.items.destroy', $item) }}" onsubmit="return confirm('Видалити або архівувати сеанс?')">
                                    @csrf
                                    @method('DELETE')
                                    <button class="btn-ghost !px-2 !py-1" type="submit">Delete</button>
                                </form>
                            </div>
                        </td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>
</section>
@endsection
