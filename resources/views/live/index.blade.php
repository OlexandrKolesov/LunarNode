@extends('layouts.app')

@section('title', 'Live')

@push('head')
    @vite('resources/js/live-scene.js')
@endpush

@section('content')
<div
    x-data="{
        showSplash: false,
        skipNext: false,
        infoOpen: false,
        isAuthenticated: {{ auth()->check() ? 'true' : 'false' }},
        init() {
            const skip = localStorage.getItem('lunarnode_skip_splash') === '1'
                || sessionStorage.getItem('lunarnode_guest_entered') === '1';
            this.showSplash = !skip;
            document.body.classList.toggle('overflow-hidden', this.showSplash);
            this.$watch('showSplash', (value) => {
                document.body.classList.toggle('overflow-hidden', value);
            });
            window.addEventListener('lunarnode:show-splash', () => {
                this.showSplash = true;
            });
        },
        enter() {
            if (this.skipNext) {
                localStorage.setItem('lunarnode_skip_splash', '1');
            }
            if (!this.isAuthenticated) {
                window.location.href = '{{ route('login') }}';
                return;
            }
            this.showSplash = false;
        }
    }"
    data-live-root
    class="relative"
>
    {{-- Splash --}}
    <div
        x-show="showSplash"
        x-transition.opacity
        class="fixed inset-0 z-50 flex items-end justify-start overflow-y-auto bg-[#07101c]"
        style="display: none;"
    >
        <img src="{{ asset('images/antenna-hero.jpg') }}" alt="NASA Deep Space Network Goldstone DSS-14 Parabolic Antenna" class="absolute inset-0 h-full w-full object-cover object-center opacity-100">
        <div class="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/75 via-black/35 to-transparent"></div>

        <div class="relative z-10 flex w-full flex-col justify-between gap-8 p-8 md:flex-row md:items-end md:p-14">
            <div class="w-full max-w-2xl fade-up">
                <h1 class="brand-wordmark text-5xl font-bold tracking-tight leading-none text-white drop-shadow-sm md:text-7xl">LUNARNODE</h1>
                <p class="mt-3 max-w-lg text-base font-normal leading-relaxed text-white/95 drop-shadow-sm md:text-lg">
                    Статус місячного радіозв’язку Earth–Moon–Earth у реальному часі
                </p>

                <div class="mt-7 flex flex-wrap items-center gap-5">
                    <button type="button" class="btn-primary min-w-36 cursor-pointer" @click="enter()">ENTER</button>
                    <button
                        type="button"
                        @click="infoOpen = !infoOpen"
                        :aria-expanded="infoOpen"
                        class="telemetry cursor-pointer text-xs font-medium tracking-[0.14em] uppercase text-white/90 transition hover:text-white"
                        x-text="infoOpen ? '- less info' : '+ more info'"
                    >+ more info</button>
                </div>

                <div
                    x-show="infoOpen"
                    x-transition:enter="transition ease-out duration-200"
                    x-transition:enter-start="opacity-0 translate-y-2"
                    x-transition:enter-end="opacity-100 translate-y-0"
                    x-transition:leave="transition ease-in duration-150"
                    x-transition:leave-start="opacity-100 translate-y-0"
                    x-transition:leave-end="opacity-0 translate-y-2"
                    class="mt-5 max-w-xl border border-black/15 bg-white/90 p-6 text-gray-900 backdrop-blur-sm shadow-2xl"
                    style="display: none;"
                >
                    <h2 class="text-base font-bold tracking-tight text-gray-950">Запрошуємо до EME-станції LunarNode</h2>
                    <p class="mt-2.5 text-xs leading-relaxed text-gray-800">
                        Станція LunarNode моделює дальній радіозв’язок Earth–Moon–Earth (EME), використовуючи Місяць як природний пасивний ретранслятор радіохвиль на частоті 1296.1 МГц.
                    </p>
                    <p class="mt-2 text-xs leading-relaxed text-gray-800">
                        Цей онлайн-інструмент дозволяє в реальному часі бачити положення Місяця над Києвом, статус доступності каналу, відстань до цілі, доплерівський зсув та розрахункову затримку сигналу туди й назад (~2.5 с).
                    </p>
                    <p class="mt-2 text-xs leading-relaxed text-gray-800">
                        Ви можете спостерігати за роботою антени, аналізувати електромагнітну хвилю та надіслати тестовий радіосигнал до Місяця. Для бронювання операторських слотів і доступу до параметрів SDR виконайте вхід.
                    </p>
                    <p class="mt-2.5 text-xs font-semibold text-gray-950">
                        Щоб розпочати, натисніть кнопку ENTER нижче.
                    </p>
                    <div class="mt-4 border-t border-gray-300/80 pt-3">
                        <a href="{{ route('info') }}" class="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-gray-900 hover:underline">
                            <span>Детальніше</span>
                            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                                <path d="M5 12h14M13 6l6 6-6 6"/>
                            </svg>
                        </a>
                    </div>
                </div>

                <label class="mt-6 inline-flex cursor-pointer items-center gap-2 text-xs text-white/85">
                    <input type="checkbox" x-model="skipNext" class="rounded-none border-white/50 bg-black/30">
                    <span>skip next time</span>
                </label>
            </div>

            <div class="flex shrink-0 items-center gap-4 self-start border border-white/15 bg-black/45 px-4 py-2.5 backdrop-blur-sm md:self-end">
                <a
                    href="https://iscip.kpi.ua/"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="group flex items-center gap-2.5 transition hover:text-white"
                >
                    <span class="partner-logo-badge">
                        <img src="{{ asset('images/logos/iszzi-kpi.jpg') }}" alt="ІСЗЗІ КПІ" class="partner-logo">
                    </span>
                    <span class="text-[11px] font-semibold tracking-tight text-white/95 group-hover:text-white">ІСЗЗІ КПІ</span>
                </a>
                <div class="h-6 w-px bg-white/20"></div>
                <a
                    href="https://rtf.kpi.ua/"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="group flex items-center gap-2.5 transition hover:text-white"
                >
                    <span class="partner-logo-badge">
                        <img src="{{ asset('images/logos/rtf-kpi.jpg') }}" alt="РТФ КПІ" class="partner-logo">
                    </span>
                    <span class="text-[11px] font-semibold tracking-tight text-white/95 group-hover:text-white">РТФ КПІ</span>
                </a>
            </div>
        </div>
    </div>

    <section class="mx-auto max-w-7xl px-4 py-6">
        <div class="grid gap-4 lg:grid-cols-12">
            {{-- Left / 2D DSN antenna schematic + EM / LIGO wave diagnostics --}}
            <div class="panel lg:col-span-6 overflow-hidden">
                <div class="flex items-center justify-between border-b border-[var(--color-dsn-line)] px-4 py-3">
                    <div class="status-badge">
                        <span data-status-led class="led led-off"></span>
                        <span data-status-text>НЕДОСТУПНО</span>
                    </div>
                    <div class="telemetry text-[11px] text-[var(--color-dsn-muted)]" data-utc-clock>--</div>
                </div>

                <div data-antenna-canvas class="relative h-64 w-full bg-[#06090f] md:h-72"></div>

                <div class="space-y-3 border-t border-[var(--color-dsn-line)] p-4">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <button type="button" class="btn-primary cursor-pointer disabled:cursor-not-allowed disabled:opacity-45" data-ping>
                            НАДІСЛАТИ СИГНАЛ
                        </button>
                        <div class="inline-flex flex-wrap border border-[var(--color-dsn-line)] bg-black/50 p-0.5" role="group" aria-label="Режим графіка хвилі">
                            <button
                                type="button"
                                data-wave-mode="em"
                                class="telemetry cursor-pointer px-2.5 py-1.5 text-[10px] font-semibold tracking-[0.08em] uppercase transition bg-[var(--color-dsn-accent)] text-black"
                            >
                                Плоскополяризована ЕМ-хвиля
                            </button>
                            <button
                                type="button"
                                data-wave-mode="ligo"
                                class="telemetry cursor-pointer px-2.5 py-1.5 text-[10px] font-semibold tracking-[0.08em] uppercase transition text-[var(--color-dsn-muted)] hover:text-white"
                            >
                                Осцилограма сигналу (TX / RX)
                            </button>
                        </div>
                    </div>

                    <canvas data-scope width="720" height="280" class="h-64 w-full border border-[var(--color-dsn-line)] bg-[#05070a] md:h-72"></canvas>
                </div>
            </div>

            {{-- Right / 3D Viewport (EARTH-MOON / SOLAR SYSTEM) + REAL RATE + Fullscreen + telemetry --}}
            <div class="panel lg:col-span-6 overflow-hidden flex flex-col justify-between">
                <div data-scene-viewport class="relative flex flex-1 flex-col bg-[#02040a] overflow-hidden">
                    {{-- Top 3D Viewport Bar --}}
                    <div class="z-20 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-dsn-line)] bg-[#0b0d12]/90 px-3 py-2 backdrop-blur-sm">
                        <div class="inline-flex border border-[var(--color-dsn-line)] bg-black/50 p-0.5" role="group" aria-label="Режим 3D-сцени">
                            <button
                                type="button"
                                data-scene-mode="earth-moon"
                                class="cursor-pointer px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase transition bg-[var(--color-dsn-accent)] text-black"
                            >
                                EARTH–MOON
                            </button>
                            <button
                                type="button"
                                data-scene-mode="solar-system"
                                class="cursor-pointer px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase transition text-[var(--color-dsn-muted)] hover:text-white"
                            >
                                SOLAR SYSTEM
                            </button>
                        </div>

                        <div class="flex items-center gap-3">
                            <label data-earth-moon-only class="flex cursor-pointer items-center gap-1.5 text-[11px] text-[var(--color-dsn-muted)]">
                                <input type="checkbox" data-force-moon class="rounded-none border-[var(--color-dsn-line)] bg-transparent">
                                <span>Симуляція: Показати Місяць</span>
                            </label>

                            <button
                                type="button"
                                data-fullscreen-btn
                                class="btn-ghost cursor-pointer !px-2 !py-1.5"
                                title="На весь екран"
                                aria-label="На весь екран"
                            >
                                <svg data-fs-enter-icon class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                                    <path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>
                                </svg>
                                <svg data-fs-exit-icon class="hidden h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                                    <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7"/>
                                </svg>
                            </button>
                        </div>
                    </div>

                    {{-- 3D WebGL Canvas Host + Collapsible Planet Card Overlay --}}
                    <div data-sky-canvas class="relative min-h-[20rem] flex-1 w-full bg-[#02040a] md:min-h-[25rem]">
                        <div
                            data-planet-card
                            class="hidden absolute right-3 top-3 z-20 w-64 border border-[var(--color-dsn-line)] bg-[#0b0d12]/90 p-3.5 shadow-2xl backdrop-blur-sm"
                        >
                            <div class="flex items-start justify-between gap-2">
                                <div>
                                    <div data-planet-name class="text-sm font-semibold tracking-[0.08em] uppercase text-white">--</div>
                                    <div data-planet-type class="mt-0.5 text-[10px] tracking-[0.12em] uppercase text-[var(--color-dsn-muted)]">--</div>
                                </div>
                                <button
                                    type="button"
                                    data-planet-close
                                    class="cursor-pointer p-1 text-[var(--color-dsn-muted)] transition hover:text-white"
                                    aria-label="Закрити картку планети"
                                >
                                    <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                                        <path d="M6 6l12 12M18 6L6 18"/>
                                    </svg>
                                </button>
                            </div>
                            <dl class="mt-3 space-y-1.5 border-t border-[var(--color-dsn-line)] pt-2.5 text-[11px]">
                                <div class="flex justify-between gap-2">
                                    <dt class="text-[var(--color-dsn-muted)]">Від Сонця</dt>
                                    <dd data-planet-sun-dist class="telemetry text-right text-white">--</dd>
                                </div>
                                <div class="flex justify-between gap-2">
                                    <dt class="text-[var(--color-dsn-muted)]">Від Землі</dt>
                                    <dd data-planet-earth-dist class="telemetry text-right text-white">--</dd>
                                </div>
                            </dl>
                            <button
                                type="button"
                                data-solar-reset-cam
                                class="btn-ghost mt-3 w-full cursor-pointer !py-1.5 !text-[10px]"
                            >
                                Огляд системи
                            </button>
                        </div>
                    </div>

                    {{-- Integrated Bottom REAL RATE Time Bar (works in windowed & fullscreen) --}}
                    <div data-time-bar class="z-20 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-dsn-line)] bg-black/80 px-3 py-2 backdrop-blur-sm">
                        <button
                            type="button"
                            data-live-reset
                            class="status-badge cursor-pointer whitespace-nowrap px-2 py-1 text-white transition hover:bg-white/10"
                            title="Повернутися до поточного часу (1x)"
                        >
                            <span data-live-led class="led led-ok"></span>
                            <span>LIVE</span>
                        </button>

                        <div class="flex flex-wrap items-center gap-1.5">
                            <button
                                type="button"
                                data-time-dir
                                class="telemetry cursor-pointer border border-[var(--color-dsn-line)] px-1.5 py-1 text-[10px] font-semibold text-[var(--color-dsn-muted)] transition hover:border-white/40 hover:text-white"
                                title="Напрямок часу (вперед / назад)"
                                aria-label="Напрямок часу"
                            >
                                <svg data-dir-fwd-icon class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                                    <path d="M5 6l7 6-7 6M13 6l7 6-7 6"/>
                                </svg>
                                <svg data-dir-rev-icon class="hidden h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                                    <path d="M19 6l-7 6 7 6M11 6l-7 6 7 6"/>
                                </svg>
                            </button>

                            <div class="inline-flex border border-[var(--color-dsn-line)] bg-black/50 p-0.5" role="group" aria-label="Швидкість часу">
                                <button type="button" data-rate-btn data-rate="1" class="telemetry cursor-pointer whitespace-nowrap px-2 py-0.5 text-[10px] font-semibold tracking-[0.06em] transition bg-[var(--color-dsn-accent)] text-black">REAL RATE (1x)</button>
                                <button type="button" data-rate-btn data-rate="3600" class="telemetry cursor-pointer whitespace-nowrap px-2 py-0.5 text-[10px] transition text-[var(--color-dsn-muted)] hover:text-white">1 год/с</button>
                                <button type="button" data-rate-btn data-rate="86400" class="telemetry cursor-pointer whitespace-nowrap px-2 py-0.5 text-[10px] transition text-[var(--color-dsn-muted)] hover:text-white">1 день/с</button>
                                <button type="button" data-rate-btn data-rate="2592000" class="telemetry cursor-pointer whitespace-nowrap px-2 py-0.5 text-[10px] transition text-[var(--color-dsn-muted)] hover:text-white">1 міс/с</button>
                            </div>

                            <input
                                data-time-slider
                                type="range"
                                min="-24"
                                max="24"
                                step="0.1"
                                value="0"
                                title="Плавне зміщення часу (-24..+24 год)"
                                class="w-20 accent-[var(--color-dsn-accent)] sm:w-24"
                            >
                        </div>

                        <div data-sim-clock class="telemetry whitespace-nowrap text-[10px] text-[var(--color-dsn-text)]">--</div>
                    </div>
                </div>

                <div class="grid gap-2 border-t border-[var(--color-dsn-line)] p-3.5 sm:grid-cols-4 telemetry text-[11px]">
                    <div class="border border-[var(--color-dsn-line)] p-2"><div class="text-[var(--color-dsn-muted)]">Азимут</div><div data-az>--</div></div>
                    <div class="border border-[var(--color-dsn-line)] p-2"><div class="text-[var(--color-dsn-muted)]">Елевація</div><div data-el>--</div></div>
                    <div class="border border-[var(--color-dsn-line)] p-2"><div class="text-[var(--color-dsn-muted)]">Відстань</div><div data-dist>--</div></div>
                    <div class="border border-[var(--color-dsn-line)] p-2"><div class="text-[var(--color-dsn-muted)]">Затримка</div><div data-delay>--</div></div>
                    <div class="border border-[var(--color-dsn-line)] p-2"><div class="text-[var(--color-dsn-muted)]">Доплер</div><div data-doppler>--</div></div>
                    <div class="border border-[var(--color-dsn-line)] p-2"><div class="text-[var(--color-dsn-muted)]">SNR</div><div data-snr>--</div></div>
                    <div class="sm:col-span-2 border border-[var(--color-dsn-line)] p-2"><div class="text-[var(--color-dsn-muted)]">Таймер</div><div data-timer>--</div></div>
                </div>
            </div>
        </div>

        <div class="mt-8">
            <h2 class="mb-4 text-sm tracking-[0.18em] uppercase text-[var(--color-dsn-muted)]">Найближчі заплановані ефіри</h2>
            <div class="grid gap-4 md:grid-cols-3">
                @forelse ($upcoming as $session)
                    <a href="{{ route('items.show', $session) }}" class="panel block overflow-hidden transition hover:border-white/30">
                        <div class="h-36 overflow-hidden bg-black">
                            <img
                                src="{{ $session->image_path ? (str_starts_with($session->image_path, 'images/') ? asset($session->image_path) : asset('storage/'.$session->image_path)) : asset('images/antenna-hero.jpg') }}"
                                alt=""
                                class="h-full w-full object-cover opacity-80"
                            >
                        </div>
                        <div class="space-y-2 p-4">
                            <div class="status-badge">
                                <span class="led {{ $session->slotStatus() === 'ДОСТУПНО' ? 'led-ok' : 'led-off' }}"></span>
                                {{ $session->slotStatus() }}
                            </div>
                            <h3 class="text-sm font-medium text-white">{{ $session->title }}</h3>
                            <p class="telemetry text-[11px] text-[var(--color-dsn-muted)]">
                                {{ $session->starts_at->format('Y-m-d H:i') }} — {{ $session->ends_at->format('H:i') }} UTC
                            </p>
                            <p class="text-[11px] text-[var(--color-dsn-muted)]">
                                {{ $session->active_applications_count }}/{{ $session->capacity }} слотів
                            </p>
                        </div>
                    </a>
                @empty
                    <div class="panel p-4 text-sm text-[var(--color-dsn-muted)]">Немає запланованих опублікованих сеансів.</div>
                @endforelse
            </div>
        </div>
    </section>
</div>
@endsection
