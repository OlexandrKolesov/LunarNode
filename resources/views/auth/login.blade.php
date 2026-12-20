@extends('layouts.app')

@section('title', 'Вхід')

@section('content')
<section class="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
    <div class="panel w-full p-6">
        <h1 class="text-xl font-semibold tracking-[0.12em] text-white">Вхід</h1>
        <p class="mt-1 text-sm text-[var(--color-dsn-muted)]">Операторський доступ до бронювання слотів</p>
        <form method="POST" action="{{ route('login') }}" class="mt-6 space-y-4">
            @csrf
            <label class="block text-xs text-[var(--color-dsn-muted)]">
                Email
                <input type="email" name="email" value="{{ old('email') }}" required class="input-dark mt-1" autocomplete="username">
            </label>
            @error('email') <p class="text-sm text-[var(--color-dsn-warn)]">{{ $message }}</p> @enderror
            <label class="block text-xs text-[var(--color-dsn-muted)]">
                Пароль
                <input type="password" name="password" required class="input-dark mt-1" autocomplete="current-password">
            </label>
            <label class="flex items-center gap-2 text-xs text-[var(--color-dsn-muted)]">
                <input type="checkbox" name="remember" class="rounded-none">
                Запам'ятати сесію
            </label>
            <button class="btn-primary w-full" type="submit">Увійти</button>
        </form>
        <p class="mt-4 text-sm text-[var(--color-dsn-muted)]">
            Немає акаунта? <a href="{{ route('register') }}" class="text-white underline">Реєстрація</a>
        </p>

        <div class="mt-6 border-t border-[var(--color-dsn-line)] pt-5">
            <p class="mb-3 text-xs text-[var(--color-dsn-muted)]">
                Огляд телеметрії Live, каталогу сеансів та відкритих матеріалів доступний без авторизації:
            </p>
            <a
                href="{{ route('live') }}"
                onclick="sessionStorage.setItem('lunarnode_guest_entered', '1')"
                class="btn-ghost flex w-full items-center justify-center gap-2 text-center"
            >
                <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                    <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/>
                    <circle cx="12" cy="12" r="2.5"/>
                </svg>
                <span>Продовжити як гість (вільний перегляд)</span>
            </a>
        </div>
    </div>
</section>
@endsection
