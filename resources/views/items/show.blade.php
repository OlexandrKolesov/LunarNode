@extends('layouts.app')

@section('title', $item->title)

@section('content')
<section class="mx-auto max-w-5xl px-4 py-8">
    <a href="{{ route('items.index') }}" class="mb-4 inline-flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-[var(--color-dsn-muted)] hover:text-white">
        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 18l-6-6 6-6"/></svg>
        Session Log DataBase
    </a>

    <div class="panel overflow-hidden">
        <div class="h-56 md:h-72">
            <img
                src="{{ $item->image_path ? (str_starts_with($item->image_path, 'images/') ? asset($item->image_path) : asset('storage/'.$item->image_path)) : asset('images/antenna-hero.jpg') }}"
                alt=""
                class="h-full w-full object-cover"
            >
        </div>
        <div class="space-y-4 p-6">
            <div class="flex flex-wrap items-center gap-3">
                <span class="telemetry text-[11px] tracking-[0.14em] text-[var(--color-dsn-muted)]">{{ $item->category->name }}</span>
                <span class="status-badge">
                    <span class="led {{ $item->slotStatus() === 'ДОСТУПНО' ? 'led-ok' : 'led-off' }}"></span>
                    {{ $item->slotStatus() }}
                </span>
            </div>
            <h1 class="text-2xl font-semibold text-white">{{ $item->title }}</h1>
            <p class="telemetry text-[12px] text-[var(--color-dsn-muted)]">
                {{ $item->starts_at->format('Y-m-d H:i') }} — {{ $item->ends_at->format('Y-m-d H:i') }} UTC
                · вільних місць: {{ $item->freeSlots() }} / {{ $item->capacity }}
            </p>
            <p class="text-sm leading-relaxed text-[var(--color-dsn-text)]">{{ $item->description }}</p>

            @error('booking')
                <div class="border border-[var(--color-dsn-warn)] px-3 py-2 text-sm text-[var(--color-dsn-warn)]">{{ $message }}</div>
            @enderror

            <div class="flex flex-wrap gap-3">
                @auth
                    @if ($userApplication?->status === 'active')
                        <form method="POST" action="{{ route('applications.destroy', $item) }}">
                            @csrf
                            @method('DELETE')
                            <button class="btn-ghost" type="submit">Скасувати бронювання</button>
                        </form>
                    @elseif ($item->isBookable())
                        <form method="POST" action="{{ route('applications.store', $item) }}">
                            @csrf
                            <button class="btn-primary" type="submit">Забронювати слот</button>
                        </form>
                    @else
                        <span class="status-badge"><span class="led led-off"></span> НЕДОСТУПНО</span>
                    @endif
                @else
                    <a href="{{ route('login') }}" class="btn-primary">Увійти, щоб забронювати</a>
                @endauth
            </div>
        </div>
    </div>

    <div class="panel mt-6 p-6">
        <h2 class="mb-4 text-sm tracking-[0.16em] uppercase text-[var(--color-dsn-muted)]">Дані оператора</h2>

        @if ($hasAccess)
            <div class="grid gap-4 md:grid-cols-2">
                <div class="border border-[var(--color-dsn-line)] p-4">
                    <h3 class="mb-2 text-xs tracking-[0.14em] uppercase text-[var(--color-dsn-accent)]">SDR stream</h3>
                    <dl class="telemetry space-y-1 text-[12px]">
                        <div class="flex justify-between gap-4"><dt class="text-[var(--color-dsn-muted)]">Host</dt><dd>sdr.lunarnode.local</dd></div>
                        <div class="flex justify-between gap-4"><dt class="text-[var(--color-dsn-muted)]">Port</dt><dd>5555</dd></div>
                        <div class="flex justify-between gap-4"><dt class="text-[var(--color-dsn-muted)]">Protocol</dt><dd>rtl_tcp</dd></div>
                        <div class="flex justify-between gap-4"><dt class="text-[var(--color-dsn-muted)]">Center</dt><dd>1296.100 MHz</dd></div>
                    </dl>
                </div>
                <div class="border border-[var(--color-dsn-line)] p-4">
                    <h3 class="mb-2 text-xs tracking-[0.14em] uppercase text-[var(--color-dsn-accent)]">Doppler table</h3>
                    <table class="telemetry w-full text-left text-[12px]">
                        <thead class="text-[var(--color-dsn-muted)]"><tr><th class="py-1">UTC</th><th>Offset Hz</th></tr></thead>
                        <tbody>
                            <tr><td class="py-1">{{ $item->starts_at->format('H:i') }}</td><td>+182.4</td></tr>
                            <tr><td class="py-1">{{ $item->starts_at->copy()->addHour()->format('H:i') }}</td><td>+41.2</td></tr>
                            <tr><td class="py-1">{{ $item->ends_at->format('H:i') }}</td><td>-156.8</td></tr>
                        </tbody>
                    </table>
                </div>
                <div class="border border-[var(--color-dsn-line)] p-4 md:col-span-2">
                    <h3 class="mb-2 text-xs tracking-[0.14em] uppercase text-[var(--color-dsn-accent)]">Raw telemetry log</h3>
                    <pre class="telemetry overflow-x-auto bg-black/50 p-3 text-[11px] text-[var(--color-dsn-text)]">UTC={{ $item->starts_at->toIso8601String() }}
AZ=142.18 EL=27.44 DIST=384401km DELAY=2.563s SNR=8.2dB
MODE=JT65 GRID=KO50 MODEM=WSJT-X PROFILE=eme_kyiv
STATION=LunarNode OPERATOR={{ auth()->user()->name }}</pre>
                    <a href="{{ route('items.config', $item) }}" class="btn-ghost mt-3 inline-flex gap-2">
                        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14"/></svg>
                        Завантажити конфігурацію сеансу
                    </a>
                </div>
            </div>
        @else
            <div class="flex flex-col items-center justify-center gap-3 border border-dashed border-[var(--color-dsn-line)] px-6 py-12 text-center">
                <svg class="h-10 w-10 text-[var(--color-dsn-muted)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <rect x="5" y="11" width="14" height="10" rx="1"/>
                    <path d="M8 11V8a4 4 0 018 0v3"/>
                </svg>
                <p class="max-w-md text-sm text-[var(--color-dsn-muted)]">
                    Доступ обмежено: забронюйте слот, щоб відкрити параметри SDR-потоку та телеметрії.
                </p>
            </div>
        @endif
    </div>
</section>
@endsection
