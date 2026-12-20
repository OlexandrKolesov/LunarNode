<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'LunarNode') — Earth-Moon-Earth Station</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    @stack('head')
</head>
<body class="@yield('body_class', '')" x-data="{ menuOpen: false }" @keydown.escape.window="menuOpen = false">
    <header class="fixed inset-x-0 top-0 z-40 border-b border-[var(--color-dsn-line)] bg-black/80 backdrop-blur">
        <div class="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4">
            <a href="{{ route('live') }}" class="flex items-center gap-2.5 text-white">
                <img src="{{ asset('images/logo-antenna.png') }}" alt="LunarNode" class="h-8 w-8 shrink-0 object-contain">
                <span class="brand-wordmark text-base font-bold tracking-tight text-white">LUNARNODE</span>
            </a>

            <nav class="hidden items-center md:flex" aria-label="Main">
                <a href="{{ route('live') }}" class="nav-tab {{ request()->routeIs('live') ? 'nav-tab-active' : '' }}">Live</a>
                <a href="{{ route('items.index') }}" class="nav-tab {{ request()->routeIs('items.*') ? 'nav-tab-active' : '' }}">Session Log DataBase</a>
                <a href="{{ route('dsp') }}" class="nav-tab {{ request()->routeIs('dsp') ? 'nav-tab-active' : '' }}">Digital Signal Processing</a>
                <a href="{{ route('info') }}" class="nav-tab {{ request()->routeIs('info') ? 'nav-tab-active' : '' }}">INFO</a>
            </nav>

            <button type="button" class="btn-ghost !px-2" @click="menuOpen = !menuOpen" aria-label="Menu">
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M4 7h16M4 12h16M4 17h16"/>
                </svg>
            </button>
        </div>

        <div
            x-show="menuOpen"
            x-transition.opacity
            class="absolute right-4 top-14 z-50 w-72 border border-[var(--color-dsn-line)] bg-[var(--color-dsn-panel)] shadow-2xl"
            @click.outside="menuOpen = false"
            style="display: none;"
        >
            <div class="border-b border-[var(--color-dsn-line)] p-3 md:hidden">
                <a href="{{ route('live') }}" class="block py-2 text-xs tracking-[0.14em] uppercase">Live</a>
                <a href="{{ route('items.index') }}" class="block py-2 text-xs tracking-[0.14em] uppercase">Session Log DataBase</a>
                <a href="{{ route('dsp') }}" class="block py-2 text-xs tracking-[0.14em] uppercase">Digital Signal Processing</a>
                <a href="{{ route('info') }}" class="block py-2 text-xs tracking-[0.14em] uppercase">INFO</a>
            </div>

            @guest
                <div class="p-3 space-y-1">
                    <a href="{{ route('login') }}" class="block py-2 text-sm">Вхід</a>
                    <a href="{{ route('register') }}" class="block py-2 text-sm">Реєстрація</a>
                    <button type="button" class="mt-2 w-full btn-ghost" @click="$store.splash.show(); menuOpen = false">Показати вступний екран</button>
                </div>
            @else
                <div class="border-b border-[var(--color-dsn-line)] p-3">
                    <div class="text-sm font-medium text-white">{{ auth()->user()->name }}</div>
                    <div class="telemetry mt-1 text-[11px] tracking-[0.16em] text-[var(--color-dsn-muted)]">
                        {{ auth()->user()->isAdmin() ? 'STATION ADMIN' : 'OPERATOR' }}
                    </div>
                </div>
                <div class="p-3 space-y-1">
                    <a href="{{ route('dashboard') }}" class="block py-2 text-sm">Особистий кабінет</a>
                    @if(auth()->user()->isAdmin())
                        <div class="my-2 border-t border-[var(--color-dsn-line)] pt-2 text-[10px] tracking-[0.18em] text-[var(--color-dsn-muted)]">УПРАВЛІННЯ СТАНЦІЄЮ</div>
                        <a href="{{ route('admin.dashboard') }}" class="block py-2 text-sm">Адмін-панель і статистика</a>
                        <a href="{{ route('admin.items.create') }}" class="block py-2 text-sm">+ Створити новий сеанс</a>
                        <a href="{{ route('admin.export.csv') }}" class="block py-2 text-sm">Експорт журналу (CSV)</a>
                    @endif
                    <form method="POST" action="{{ route('logout') }}" class="pt-2">
                        @csrf
                        <button type="submit" class="w-full btn-ghost">Вихід</button>
                    </form>
                </div>
            @endguest
        </div>
    </header>

    <main class="min-h-screen pt-14">
        @if (session('status'))
            <div class="mx-auto max-w-7xl px-4 pt-4">
                <div class="panel px-4 py-3 text-sm text-[var(--color-dsn-accent)]">{{ session('status') }}</div>
            </div>
        @endif
        @yield('content')
    </main>

    <footer class="border-t border-[var(--color-dsn-line)] bg-[#05070a] py-8 text-xs text-[var(--color-dsn-muted)]">
        <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-6 px-4">
            <a
                href="https://iscip.kpi.ua/"
                target="_blank"
                rel="noopener noreferrer"
                class="group flex items-center gap-3 transition hover:text-white"
            >
                <span class="partner-logo-badge">
                    <img
                        src="{{ asset('images/logos/iszzi-kpi.jpg') }}"
                        alt="ІСЗЗІ КПІ ім. Ігоря Сікорського"
                        class="partner-logo"
                    >
                </span>
                <div class="leading-tight">
                    <div class="text-[11px] font-semibold tracking-tight text-white/95 group-hover:text-white">ІСЗЗІ КПІ</div>
                    <div class="telemetry text-[10px] tracking-[0.12em] uppercase text-[var(--color-dsn-muted)]">Спецзв'язок та захист інформації</div>
                </div>
            </a>

            <div class="hidden h-7 w-px bg-[var(--color-dsn-line)] sm:block"></div>

            <a
                href="https://rtf.kpi.ua/"
                target="_blank"
                rel="noopener noreferrer"
                class="group flex items-center gap-3 transition hover:text-white"
            >
                <span class="partner-logo-badge">
                    <img
                        src="{{ asset('images/logos/rtf-kpi.jpg') }}"
                        alt="Радіотехнічний факультет КПІ ім. Ігоря Сікорського"
                        class="partner-logo"
                    >
                </span>
                <div class="leading-tight">
                    <div class="text-[11px] font-semibold tracking-tight text-white/95 group-hover:text-white">РТФ КПІ</div>
                    <div class="telemetry text-[10px] tracking-[0.12em] uppercase text-[var(--color-dsn-muted)]">Радіотехнічний факультет</div>
                </div>
            </a>
        </div>
    </footer>

    @stack('scripts')
</body>
</html>
