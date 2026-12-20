@extends('layouts.app')

@section('title', 'Digital Signal Processing')

@push('head')
    @vite('resources/js/dsp.js')
@endpush

@section('content')
<section class="mx-auto max-w-7xl px-4 py-8" data-dsp-root x-data="lunarnodeLinkBudget()">
    <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
            <h1 class="text-2xl font-semibold tracking-[0.08em] text-white">Digital Signal Processing</h1>
            <p class="mt-1 text-sm text-[var(--color-dsn-muted)]">Аналіз цифрового сигналу, двоканальний DSP-аналізатор (W0 / W1), параметри антени та прилади ВЧ-тракту</p>
        </div>

        <div class="inline-flex flex-wrap border border-[var(--color-dsn-line)] bg-black/50 p-0.5" role="group" aria-label="Режим модуляції">
            <button
                type="button"
                @click="setMode('JT65')"
                :class="mode === 'JT65' ? 'bg-[var(--color-dsn-accent)] text-black font-semibold' : 'text-[var(--color-dsn-muted)] hover:text-white'"
                class="telemetry cursor-pointer px-3 py-1.5 text-[11px] tracking-[0.12em] uppercase transition"
            >JT65</button>
            <button
                type="button"
                @click="setMode('Q65')"
                :class="mode === 'Q65' ? 'bg-[var(--color-dsn-accent)] text-black font-semibold' : 'text-[var(--color-dsn-muted)] hover:text-white'"
                class="telemetry cursor-pointer px-3 py-1.5 text-[11px] tracking-[0.12em] uppercase transition"
            >Q65</button>
            <button
                type="button"
                @click="setMode('CW')"
                :class="mode === 'CW' ? 'bg-[var(--color-dsn-accent)] text-black font-semibold' : 'text-[var(--color-dsn-muted)] hover:text-white'"
                class="telemetry cursor-pointer px-3 py-1.5 text-[11px] tracking-[0.12em] uppercase transition"
            >CW</button>
            <button
                type="button"
                @click="setMode('AM')"
                :class="mode === 'AM' ? 'bg-[var(--color-dsn-accent)] text-black font-semibold' : 'text-[var(--color-dsn-muted)] hover:text-white'"
                class="telemetry cursor-pointer px-3 py-1.5 text-[11px] tracking-[0.12em] uppercase transition"
            >AM</button>
            <button
                type="button"
                @click="setMode('FM')"
                :class="mode === 'FM' ? 'bg-[var(--color-dsn-accent)] text-black font-semibold' : 'text-[var(--color-dsn-muted)] hover:text-white'"
                class="telemetry cursor-pointer px-3 py-1.5 text-[11px] tracking-[0.12em] uppercase transition"
            >FM</button>
        </div>
    </div>

    <div class="grid gap-4 lg:grid-cols-12">
        {{-- Left column: Two scientific DSP plots --}}
        <div class="space-y-4 lg:col-span-8">
            {{-- Graph 1: Digital Signal --}}
            <div class="panel overflow-hidden">
                <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-dsn-line)] px-4 py-3">
                    <div class="text-xs font-semibold tracking-[0.16em] uppercase text-white">Digital Signal</div>
                    <div class="telemetry text-[10px] tracking-[0.14em] uppercase text-[var(--color-dsn-accent)]" x-text="'MOD: ' + mode">MOD: JT65</div>
                </div>
                <div class="p-3">
                    <canvas data-dsp-digital width="760" height="250" class="h-60 w-full border border-[var(--color-dsn-line)] bg-[#05070a]"></canvas>
                </div>
                <div class="border-t border-[var(--color-dsn-line)] bg-black/35 px-4 py-3">
                    <div class="telemetry mb-1 flex items-center gap-2 text-[10px] font-semibold tracking-[0.16em] uppercase text-[var(--color-dsn-muted)]">
                        <span class="led" :class="snrMargin >= 0 ? 'led-ok' : 'led-off'"></span>
                        <span>Аналітичний висновок</span>
                    </div>
                    <p class="text-xs leading-relaxed text-[var(--color-dsn-text)]" x-text="digitalConclusion"></p>
                </div>
            </div>

            {{-- Graph 2: Dual-channel DSP Analyzer (W0 / W1) --}}
            <div class="panel overflow-hidden">
                <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-dsn-line)] px-4 py-3">
                    <div class="text-xs font-semibold tracking-[0.16em] uppercase text-white">Двоканальний DSP-аналізатор (W0 / W1)</div>
                    <div class="telemetry text-[10px] tracking-[0.14em] uppercase text-[var(--color-dsn-muted)]">Synchronous Windows</div>
                </div>
                <div class="grid gap-3 p-3 md:grid-cols-2">
                    <div>
                        <div class="telemetry mb-1.5 flex items-center justify-between text-[10px] tracking-[0.14em] uppercase text-[var(--color-dsn-muted)]">
                            <span>W0 — Вхідний сигнал</span>
                            <span class="text-[#38bdf8]">Carrier + Envelope</span>
                        </div>
                        <canvas data-dsp-w0 width="420" height="240" class="h-56 w-full border border-[var(--color-dsn-line)] bg-[#05070a]"></canvas>
                    </div>
                    <div>
                        <div class="telemetry mb-1.5 flex items-center justify-between text-[10px] tracking-[0.14em] uppercase text-[var(--color-dsn-muted)]">
                            <span>W1 — Відфільтрований сигнал</span>
                            <span class="text-[var(--color-dsn-accent)]">0.0 .. 4.95</span>
                        </div>
                        <canvas data-dsp-w1 width="420" height="240" class="h-56 w-full border border-[var(--color-dsn-line)] bg-[#05070a]"></canvas>
                    </div>
                </div>
                <div class="border-t border-[var(--color-dsn-line)] bg-black/35 px-4 py-3">
                    <div class="telemetry mb-1 flex items-center gap-2 text-[10px] font-semibold tracking-[0.16em] uppercase text-[var(--color-dsn-muted)]">
                        <span class="led" :class="snrMargin >= 0 ? 'led-ok' : 'led-off'"></span>
                        <span>Аналітичний висновок</span>
                    </div>
                    <p class="text-xs leading-relaxed text-[var(--color-dsn-text)]" x-text="analyzerConclusion"></p>
                </div>
            </div>
        </div>

        {{-- Right column: Link Budget Calculator + Analytical Conclusion --}}
        <div class="lg:col-span-4">
            <div class="panel overflow-hidden lg:sticky lg:top-20">
                <div class="border-b border-[var(--color-dsn-line)] px-5 py-3">
                    <h2 class="text-xs font-semibold tracking-[0.16em] uppercase text-white">Link Budget Calculator</h2>
                </div>
                <div class="p-5">
                    <label class="mb-4 block text-xs text-[var(--color-dsn-muted)]">
                        <span class="flex items-center justify-between">
                            <span>Діаметр параболи, м</span>
                            <span class="telemetry text-[var(--color-dsn-text)]" x-text="diameter.toFixed(1) + ' м'"></span>
                        </span>
                        <input type="range" min="1" max="12" step="0.1" x-model.number="diameter" class="mt-2 w-full accent-[var(--color-dsn-accent)]">
                    </label>

                    <label class="mb-4 block text-xs text-[var(--color-dsn-muted)]">
                        <span class="flex items-center justify-between">
                            <span>Потужність передавача, Вт</span>
                            <span class="telemetry text-[var(--color-dsn-text)]" x-text="power + ' Вт'"></span>
                        </span>
                        <input type="range" min="10" max="1000" step="10" x-model.number="power" class="mt-2 w-full accent-[var(--color-dsn-accent)]">
                    </label>

                    <label class="mb-4 block text-xs text-[var(--color-dsn-muted)]">
                        <span class="flex items-center justify-between">
                            <span>Втрати траси EME, дБ</span>
                            <span class="telemetry text-[var(--color-dsn-text)]" x-text="pathLoss.toFixed(1) + ' дБ'"></span>
                        </span>
                        <input type="range" min="240" max="270" step="0.5" x-model.number="pathLoss" class="mt-2 w-full accent-[var(--color-dsn-accent)]">
                    </label>

                    <dl class="telemetry space-y-2 border-t border-[var(--color-dsn-line)] pt-4 text-[12px]">
                        <div class="flex justify-between"><dt class="text-[var(--color-dsn-muted)]">Модуляція</dt><dd class="text-white" x-text="mode"></dd></div>
                        <div class="flex justify-between"><dt class="text-[var(--color-dsn-muted)]">Поляризація</dt><dd class="text-white" x-text="polarizationLabel"></dd></div>
                        <div class="flex justify-between"><dt class="text-[var(--color-dsn-muted)]">Gain (1296.1 МГц)</dt><dd x-text="gain.toFixed(1) + ' dBi'"></dd></div>
                        <div class="flex justify-between"><dt class="text-[var(--color-dsn-muted)]">HPBW (-3 dB)</dt><dd x-text="hpbw.toFixed(1) + '°'"></dd></div>
                        <div class="flex justify-between"><dt class="text-[var(--color-dsn-muted)]">VSWR</dt><dd :class="vswrStatus === 'ok' ? 'text-[var(--color-dsn-accent)]' : vswrStatus === 'warn' ? 'text-[var(--color-dsn-warn)]' : 'text-red-400'" x-text="Number(vswr).toFixed(2) + ' : 1'"></dd></div>
                        <div class="flex justify-between"><dt class="text-[var(--color-dsn-muted)]">Втрати поляризації</dt><dd x-text="'-' + polLossDb.toFixed(1) + ' dB'"></dd></div>
                        <div class="flex justify-between"><dt class="text-[var(--color-dsn-muted)]">EIRP</dt><dd x-text="eirp.toFixed(1) + ' dBW'"></dd></div>
                        <div class="flex justify-between"><dt class="text-[var(--color-dsn-muted)]">SNR</dt><dd :class="snrMargin >= 0 ? 'text-[var(--color-dsn-accent)]' : 'text-[var(--color-dsn-warn)]'" x-text="snr.toFixed(1) + ' dB'"></dd></div>
                        <div class="flex justify-between"><dt class="text-[var(--color-dsn-muted)]">Поріг декодування</dt><dd x-text="modeThreshold + ' dB'"></dd></div>
                        <div class="flex justify-between"><dt class="text-[var(--color-dsn-muted)]">Запас (Margin)</dt><dd :class="snrMargin >= 0 ? 'text-[var(--color-dsn-accent)]' : 'text-[var(--color-dsn-warn)]'" x-text="(snrMargin >= 0 ? '+' : '') + snrMargin.toFixed(1) + ' dB'"></dd></div>
                    </dl>
                </div>

                <div class="border-t border-[var(--color-dsn-line)] bg-black/35 px-5 py-4">
                    <div class="telemetry mb-1.5 flex items-center gap-2 text-[10px] font-semibold tracking-[0.16em] uppercase text-[var(--color-dsn-muted)]">
                        <span class="led" :class="snrMargin >= 0 ? 'led-ok' : 'led-off'"></span>
                        <span>Аналітичний висновок</span>
                    </div>
                    <p class="text-xs leading-relaxed text-[var(--color-dsn-text)]" x-text="budgetConclusion"></p>
                </div>
            </div>
        </div>
    </div>

    {{-- Section: Параметри антени та ВЧ-тракту --}}
    <div class="panel mt-6 overflow-hidden">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-dsn-line)] px-5 py-3.5">
            <h2 class="text-sm font-semibold tracking-[0.14em] uppercase text-white">Параметри антени та ВЧ-тракту</h2>
            <span class="telemetry text-[10px] tracking-[0.14em] uppercase text-[var(--color-dsn-muted)]">1296.1 MHz // EME RF FRONT-END</span>
        </div>

        <div class="grid gap-4 p-4 lg:grid-cols-12">
            {{-- A. Polar Radiation Pattern --}}
            <div class="border border-[var(--color-dsn-line)] bg-[#06090f] p-3.5 lg:col-span-5">
                <div class="mb-2 flex items-center justify-between gap-2">
                    <div class="text-xs font-semibold tracking-[0.1em] uppercase text-white">Діаграма спрямованості</div>
                    <div class="telemetry text-[10px] text-[var(--color-dsn-muted)]">Polar 0°..360°</div>
                </div>
                <canvas data-dsp-polar width="400" height="320" class="h-64 w-full border border-[var(--color-dsn-line)] bg-[#05070a]"></canvas>
            </div>

            {{-- B. Polarization Switcher + E-Vector Trajectory + Matching Controls --}}
            <div class="flex flex-col gap-4 lg:col-span-7">
                {{-- Polarization --}}
                <div class="border border-[var(--color-dsn-line)] bg-[#06090f] p-3.5">
                    <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div class="text-xs font-semibold tracking-[0.1em] uppercase text-white">Поляризація сигналу</div>
                        <span class="telemetry text-[10px] text-[var(--color-dsn-muted)]">Траєкторія кінця вектора E</span>
                    </div>
                    <div class="grid gap-3 sm:grid-cols-[1fr_180px] sm:items-center">
                        <div class="space-y-2">
                            <button
                                type="button"
                                @click="setPolarization('linear')"
                                :class="polarization === 'linear' ? 'border-[var(--color-dsn-accent)] bg-[var(--color-dsn-accent)]/15 text-white' : 'border-[var(--color-dsn-line)] text-[var(--color-dsn-muted)] hover:border-white/40 hover:text-white'"
                                class="flex w-full cursor-pointer items-center justify-between border px-3 py-2 text-left text-xs transition"
                            >
                                <span>Лінійна (Linear)</span>
                                <span class="telemetry text-[10px]">-3.5 dB</span>
                            </button>
                            <button
                                type="button"
                                @click="setPolarization('circular')"
                                :class="polarization === 'circular' ? 'border-[var(--color-dsn-accent)] bg-[var(--color-dsn-accent)]/15 text-white' : 'border-[var(--color-dsn-line)] text-[var(--color-dsn-muted)] hover:border-white/40 hover:text-white'"
                                class="flex w-full cursor-pointer items-center justify-between border px-3 py-2 text-left text-xs transition"
                            >
                                <span>Кругова (Circular — RHCP/LHCP)</span>
                                <span class="telemetry text-[10px] text-[var(--color-dsn-accent)]">-0.3 dB</span>
                            </button>
                            <button
                                type="button"
                                @click="setPolarization('elliptical')"
                                :class="polarization === 'elliptical' ? 'border-[var(--color-dsn-accent)] bg-[var(--color-dsn-accent)]/15 text-white' : 'border-[var(--color-dsn-line)] text-[var(--color-dsn-muted)] hover:border-white/40 hover:text-white'"
                                class="flex w-full cursor-pointer items-center justify-between border px-3 py-2 text-left text-xs transition"
                            >
                                <span>Еліптична (Elliptical)</span>
                                <span class="telemetry text-[10px]">-1.8 dB</span>
                            </button>
                        </div>
                        <canvas data-dsp-polarization width="180" height="144" class="h-36 w-full border border-[var(--color-dsn-line)] bg-[#05070a]"></canvas>
                    </div>
                </div>

                {{-- Impedance & VSWR Cards + Slider --}}
                <div class="border border-[var(--color-dsn-line)] bg-[#06090f] p-3.5">
                    <div class="mb-3 grid gap-2.5 sm:grid-cols-3">
                        <div class="border border-[var(--color-dsn-line)] bg-black/40 p-2.5">
                            <div class="telemetry text-[10px] uppercase text-[var(--color-dsn-muted)]">КСХН (VSWR)</div>
                            <div class="mt-1 flex items-center gap-2 telemetry text-sm font-semibold text-white">
                                <span class="led" :class="vswrStatus === 'ok' ? 'led-ok' : vswrStatus === 'warn' ? 'led-off' : 'led-danger'"></span>
                                <span x-text="Number(vswr).toFixed(2) + ' : 1'"></span>
                            </div>
                            <div class="mt-0.5 telemetry text-[9px] uppercase" :class="vswrStatus === 'ok' ? 'text-[var(--color-dsn-accent)]' : vswrStatus === 'warn' ? 'text-[var(--color-dsn-warn)]' : 'text-red-400'" x-text="vswrLabel"></div>
                        </div>

                        <div class="border border-[var(--color-dsn-line)] bg-black/40 p-2.5">
                            <div class="telemetry text-[10px] uppercase text-[var(--color-dsn-muted)]">Хвильовий опір (Z₀)</div>
                            <div class="mt-1 telemetry text-sm font-semibold text-white">50 Ω</div>
                            <div class="mt-0.5 telemetry text-[9px] text-[var(--color-dsn-muted)]" x-text="'Z_in ≈ ' + zIn.toFixed(1) + ' Ω'"></div>
                        </div>

                        <div class="border border-[var(--color-dsn-line)] bg-black/40 p-2.5">
                            <div class="telemetry text-[10px] uppercase text-[var(--color-dsn-muted)]">Зворотні втрати S₁₁</div>
                            <div class="mt-1 telemetry text-sm font-semibold text-white" x-text="returnLossDb.toFixed(1) + ' dB'"></div>
                            <div class="mt-0.5 telemetry text-[9px] text-[var(--color-dsn-muted)]" x-text="'Втрати узгодж.: ' + mismatchLossDb.toFixed(2) + ' dB'"></div>
                        </div>
                    </div>

                    <label class="block text-xs text-[var(--color-dsn-muted)]">
                        <span class="flex items-center justify-between">
                            <span>Налаштування узгодження антени (VSWR)</span>
                            <span class="telemetry text-[var(--color-dsn-text)]" x-text="Number(vswr).toFixed(2) + ' : 1'"></span>
                        </span>
                        <input type="range" min="1.00" max="3.00" step="0.05" x-model.number="vswr" class="mt-2 w-full accent-[var(--color-dsn-accent)]">
                    </label>
                </div>
            </div>

            {{-- C. Instruments: VNA (S11) + Spectrum Analyzer --}}
            <div class="border border-[var(--color-dsn-line)] bg-[#06090f] p-3.5 lg:col-span-6">
                <div class="mb-2 flex items-center justify-between">
                    <div class="text-xs font-semibold tracking-[0.1em] uppercase text-white">Векторний аналізатор кіл (VNA)</div>
                    <span class="telemetry text-[10px] text-[var(--color-dsn-muted)]">S₁₁ Return Loss</span>
                </div>
                <canvas data-dsp-vna width="520" height="220" class="h-52 w-full border border-[var(--color-dsn-line)] bg-[#05070a]"></canvas>
            </div>

            <div class="border border-[var(--color-dsn-line)] bg-[#06090f] p-3.5 lg:col-span-6">
                <div class="mb-2 flex items-center justify-between">
                    <div class="text-xs font-semibold tracking-[0.1em] uppercase text-white">Аналізатор спектра (Spectrum Analyzer)</div>
                    <span class="telemetry text-[10px] text-[var(--color-dsn-muted)]" x-text="'MOD: ' + mode"></span>
                </div>
                <canvas data-dsp-spectrum width="520" height="220" class="h-52 w-full border border-[var(--color-dsn-line)] bg-[#05070a]"></canvas>
            </div>
        </div>

        {{-- D. Automatic RF Analytical Conclusion --}}
        <div class="border-t border-[var(--color-dsn-line)] bg-black/35 px-5 py-4">
            <div class="telemetry mb-1.5 flex items-center gap-2 text-[10px] font-semibold tracking-[0.16em] uppercase text-[var(--color-dsn-muted)]">
                <span class="led" :class="vswrStatus === 'ok' ? 'led-ok' : vswrStatus === 'warn' ? 'led-off' : 'led-danger'"></span>
                <span>Аналітичний висновок (ВЧ-тракт, поляризація та модуляція)</span>
            </div>
            <p class="text-xs leading-relaxed text-[var(--color-dsn-text)]" x-text="rfConclusion"></p>
        </div>
    </div>
</section>
@endsection
