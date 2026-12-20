@extends('layouts.app')

@section('title', 'Реєстрація')

@section('content')
<section class="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
    <div class="panel w-full p-6">
        <h1 class="text-xl font-semibold tracking-[0.12em] text-white">Реєстрація</h1>
        <p class="mt-1 text-sm text-[var(--color-dsn-muted)]">Нові акаунти завжди отримують роль user</p>
        <form method="POST" action="{{ route('register') }}" class="mt-6 space-y-4">
            @csrf
            <label class="block text-xs text-[var(--color-dsn-muted)]">
                Ім'я
                <input type="text" name="name" value="{{ old('name') }}" required class="input-dark mt-1">
            </label>
            @error('name') <p class="text-sm text-[var(--color-dsn-warn)]">{{ $message }}</p> @enderror
            <label class="block text-xs text-[var(--color-dsn-muted)]">
                Email
                <input type="email" name="email" value="{{ old('email') }}" required class="input-dark mt-1">
            </label>
            @error('email') <p class="text-sm text-[var(--color-dsn-warn)]">{{ $message }}</p> @enderror
            <label class="block text-xs text-[var(--color-dsn-muted)]">
                Пароль
                <input type="password" name="password" required class="input-dark mt-1">
            </label>
            @error('password') <p class="text-sm text-[var(--color-dsn-warn)]">{{ $message }}</p> @enderror
            <label class="block text-xs text-[var(--color-dsn-muted)]">
                Підтвердження пароля
                <input type="password" name="password_confirmation" required class="input-dark mt-1">
            </label>
            <button class="btn-primary w-full" type="submit">Створити акаунт</button>
        </form>
    </div>
</section>
@endsection
