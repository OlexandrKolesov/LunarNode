@extends('layouts.app')

@section('title', 'Особистий кабінет')

@section('content')
<section class="mx-auto max-w-5xl px-4 py-8">
    <h1 class="text-2xl font-semibold text-white">Особистий кабінет</h1>
    <div class="panel mt-4 grid gap-4 p-5 md:grid-cols-3">
        <div>
            <div class="text-xs text-[var(--color-dsn-muted)]">Оператор</div>
            <div class="mt-1 text-white">{{ $user->name }}</div>
        </div>
        <div>
            <div class="text-xs text-[var(--color-dsn-muted)]">Email</div>
            <div class="mt-1 telemetry text-sm">{{ $user->email }}</div>
        </div>
        <div>
            <div class="text-xs text-[var(--color-dsn-muted)]">Роль</div>
            <div class="mt-1 telemetry text-sm">{{ $user->isAdmin() ? 'STATION ADMIN' : 'OPERATOR' }}</div>
        </div>
    </div>

    <h2 class="mt-8 mb-4 text-sm tracking-[0.16em] uppercase text-[var(--color-dsn-muted)]">Мої бронювання</h2>
    <div class="space-y-3">
        @forelse ($applications as $application)
            <div class="panel flex flex-wrap items-center justify-between gap-4 p-4">
                <div>
                    <a href="{{ route('items.show', $application->item) }}" class="text-sm text-white hover:underline">{{ $application->item->title }}</a>
                    <div class="telemetry mt-1 text-[11px] text-[var(--color-dsn-muted)]">
                        {{ $application->item->starts_at->format('Y-m-d H:i') }}
                        · статус заявки: {{ $application->status === 'active' ? 'ДОСТУПНО' : 'НЕДОСТУПНО' }}
                        · інженерний доступ: {{ $application->status === 'active' ? 'ДОСТУПНО' : 'НЕДОСТУПНО' }}
                    </div>
                </div>
                @if ($application->status === 'active')
                    <form method="POST" action="{{ route('applications.destroy', $application->item) }}">
                        @csrf
                        @method('DELETE')
                        <button class="btn-ghost" type="submit">Скасувати бронювання</button>
                    </form>
                @endif
            </div>
        @empty
            <div class="panel p-4 text-sm text-[var(--color-dsn-muted)]">Бронювань поки немає.</div>
        @endforelse
    </div>
</section>
@endsection
