@extends('layouts.app')

@section('title', 'Заявки сеансу')

@section('content')
<section class="mx-auto max-w-4xl px-4 py-8">
    <a href="{{ route('admin.dashboard') }}" class="text-xs tracking-[0.14em] uppercase text-[var(--color-dsn-muted)]">Назад до адмінки</a>
    <h1 class="mt-3 text-2xl font-semibold text-white">Заявки: {{ $item->title }}</h1>
    <div class="panel mt-6 overflow-x-auto">
        <table class="w-full text-left text-sm">
            <thead class="border-b border-[var(--color-dsn-line)] text-[var(--color-dsn-muted)]">
                <tr>
                    <th class="px-4 py-3">Оператор</th>
                    <th class="px-4 py-3">Email</th>
                    <th class="px-4 py-3">Статус</th>
                    <th class="px-4 py-3">Створено</th>
                </tr>
            </thead>
            <tbody>
                @forelse ($applications as $application)
                    <tr class="border-b border-[var(--color-dsn-line)]">
                        <td class="px-4 py-3">{{ $application->user->name }}</td>
                        <td class="px-4 py-3 telemetry text-[12px]">{{ $application->user->email }}</td>
                        <td class="px-4 py-3">{{ $application->status === 'active' ? 'ДОСТУПНО' : 'НЕДОСТУПНО' }}</td>
                        <td class="px-4 py-3 telemetry text-[12px]">{{ $application->created_at->format('Y-m-d H:i') }}</td>
                    </tr>
                @empty
                    <tr><td colspan="4" class="px-4 py-6 text-[var(--color-dsn-muted)]">Заявок немає.</td></tr>
                @endforelse
            </tbody>
        </table>
    </div>
</section>
@endsection
