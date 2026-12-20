@extends('layouts.app')

@section('title', 'INFO')
@section('body_class', 'info-page')

@section('content')
<div class="info-shell" x-data="{ modal: null }">
    <section class="bg-[#0B0D12] text-white">
        <div class="mx-auto grid max-w-7xl gap-8 px-4 py-16 md:grid-cols-2 md:items-center">
            <div class="fade-up">
                <h1 class="text-4xl font-semibold leading-tight md:text-5xl">Earth-Moon-Earth Network</h1>
                <p class="mt-4 max-w-xl text-sm leading-relaxed text-white/75">
                    LunarNode — інтерактивна платформа зв'язку через відбиття радіосигналу від Місяця.
                    На відміну від пасивного NASA DSN Now, тут можна пінгувати Місяць, бронювати слоти
                    та відкривати інженерні параметри SDR. Автор курсу: {{ $author }}.
                </p>
            </div>
            <div class="overflow-hidden">
                <img src="{{ asset('images/antenna-info.jpg') }}" alt="" class="h-72 w-full object-cover md:h-96">
            </div>
        </div>
    </section>

    <section class="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-[240px_1fr]">
        <aside>
            <div class="space-y-4 border-b border-gray-200 pb-6 text-sm text-gray-600 lg:sticky lg:top-24 lg:border-b-0 lg:pb-0">
                <div class="inline-block border border-gray-300 px-2 py-1 text-[10px] tracking-[0.18em]">ARTICLE</div>
                <div>
                    <div class="font-medium text-gray-900">Лабораторія LunarNode</div>
                    <div>{{ $authorShort }}</div>
                    <div class="telemetry text-xs text-gray-500">{{ now()->format('Y-m-d') }}</div>
                </div>
                <div>
                    <div class="mb-2 text-[10px] tracking-[0.18em] text-gray-500">CONTENTS</div>
                    <ul class="flex flex-wrap gap-x-5 gap-y-2 lg:block lg:space-y-2">
                        <li><a href="#eme" class="hover:text-black">Що таке EME?</a></li>
                        <li><a href="#how" class="hover:text-black">Як це працює?</a></li>
                        <li>
                            <a href="#gear" class="inline-flex items-center gap-1.5 hover:text-black">
                                <svg class="h-3.5 w-3.5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                                    <rect x="5" y="11" width="14" height="10" rx="1"/>
                                    <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
                                </svg>
                                <span>Апаратура станції</span>
                            </a>
                        </li>
                        <li><a href="#vs" class="hover:text-black">DSN Now vs LunarNode</a></li>
                        <li><a href="#rf-params" class="hover:text-black">Параметри антени та вимірювання</a></li>
                        <li>
                            <a href="#rules" class="inline-flex items-center gap-1.5 hover:text-black">
                                <svg class="h-3.5 w-3.5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                                    <rect x="5" y="11" width="14" height="10" rx="1"/>
                                    <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
                                </svg>
                                <span>Регламент операторів</span>
                            </a>
                        </li>
                    </ul>
                </div>
            </div>
        </aside>

        <article class="max-w-3xl">
            <div class="telemetry mb-6 text-[11px] tracking-[0.18em] text-gray-500">5 MIN READ</div>

            {{-- Section 1: Public --}}
            <div class="mb-2">
                <span class="telemetry inline-flex items-center gap-2 border border-emerald-700/30 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase text-emerald-900">
                    <span class="led led-ok"></span>
                    <span>PUBLIC / ВІДКРИТИЙ ДОСТУП</span>
                </span>
            </div>
            <h2 id="eme" class="scroll-mt-20 text-3xl font-semibold text-gray-900">Що таке EME?</h2>
            <p class="mt-4 text-[15px] leading-7 text-gray-700">
                Earth-Moon-Earth (EME) — це радіозв'язок, у якому Місяць працює як пасивний відбивач.
                Сигнал іде від наземної параболічної антени до місячної поверхні і повертається назад
                із затримкою близько 2.5 секунди. LunarNode моделює цей канал для навчання операторів.
            </p>
            <img src="{{ asset('images/antenna-hero.jpg') }}" alt="Параболічна антена EME" class="my-8 w-full object-cover">

            {{-- Section 2: Public --}}
            <div class="mt-10 mb-2">
                <span class="telemetry inline-flex items-center gap-2 border border-emerald-700/30 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase text-emerald-900">
                    <span class="led led-ok"></span>
                    <span>PUBLIC / ВІДКРИТИЙ ДОСТУП</span>
                </span>
            </div>
            <h2 id="how" class="scroll-mt-20 text-3xl font-semibold text-gray-900">Як це працює?</h2>
            <p class="mt-4 text-[15px] leading-7 text-gray-700">
                Астрономічний модуль рахує азимут і елевацію Місяця для Києва. Коли елевація додатна,
                статус стає ДОСТУПНО, 3D-антена супроводжує Місяць, а оператор може надіслати тестовий імпульс.
                Коли Місяць за горизонтом — статус НЕДОСТУПНО, і сцена показує лише зоряне небо.
            </p>

            {{-- Section 3: Restricted --}}
            <div class="mt-10 mb-2">
                <span class="telemetry inline-flex items-center gap-2 border border-gray-400 bg-gray-100 px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase text-gray-800">
                    <svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                        <rect x="5" y="11" width="14" height="10" rx="1"/>
                        <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
                    </svg>
                    <span>RESTRICTED / РЕЖИМНИЙ ДОСТУП</span>
                </span>
            </div>
            <h2 id="gear" class="scroll-mt-20 text-3xl font-semibold text-gray-900">Апаратура станції</h2>
            @auth
                <p class="mt-4 text-[15px] leading-7 text-gray-700">
                    Типовий комплект: параболічне дзеркало 3+ м, малошумний підсилювач, SDR-приймач,
                    підсилювач потужності та ПЗ для JT65/Q65/CW. Після бронювання слоту відкриваються
                    параметри rtl_tcp, таблиця доплера та конфігураційний файл сеансу.
                </p>
                <img src="{{ asset('images/dish-1.jpg') }}" alt="" class="my-8 w-full object-cover">
            @else
                <div class="mt-4 border border-gray-300 bg-gray-50 p-6">
                    <div class="flex items-start gap-3">
                        <svg class="mt-0.5 h-5 w-5 shrink-0 text-gray-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                            <rect x="5" y="11" width="14" height="10" rx="1"/>
                            <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
                        </svg>
                        <div>
                            <div class="telemetry text-[10px] font-semibold tracking-[0.18em] uppercase text-gray-500">OPERATOR CLEARANCE REQUIRED</div>
                            <p class="mt-1.5 text-sm leading-relaxed text-gray-700">
                                Режимний матеріал. Увійдіть в акаунт оператора для перегляду технічних параметрів та регламенту.
                            </p>
                            <a href="{{ route('login') }}" class="mt-4 inline-flex items-center gap-2 border border-gray-900 bg-gray-900 px-4 py-2 text-xs font-semibold tracking-[0.14em] uppercase text-white transition hover:bg-black">
                                <span>Увійти в акаунт оператора</span>
                                <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                                    <path d="M5 12h14M13 6l6 6-6 6"/>
                                </svg>
                            </a>
                        </div>
                    </div>
                </div>
            @endauth

            {{-- Section 4: Public --}}
            <div class="mt-10 mb-2">
                <span class="telemetry inline-flex items-center gap-2 border border-emerald-700/30 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase text-emerald-900">
                    <span class="led led-ok"></span>
                    <span>PUBLIC / ВІДКРИТИЙ ДОСТУП</span>
                </span>
            </div>
            <h2 id="vs" class="scroll-mt-20 text-3xl font-semibold text-gray-900">DSN Now vs LunarNode</h2>
            <p class="mt-4 text-[15px] leading-7 text-gray-700">
                NASA DSN Now — інженерне табло реального часу без дій користувача. LunarNode зберігає
                візуальну мову DSN, але додає інтерактив: пінг Місяця, бронювання, DSP-калькулятор і
                журнал сеансів для курсової роботи.
            </p>

            {{-- Section 4.5: Public RF Antenna & Measurement Parameters --}}
            <div class="mt-10 mb-2">
                <span class="telemetry inline-flex items-center gap-2 border border-emerald-700/30 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase text-emerald-900">
                    <span class="led led-ok"></span>
                    <span>PUBLIC / ВІДКРИТИЙ ДОСТУП</span>
                </span>
            </div>
            <h2 id="rf-params" class="scroll-mt-20 text-3xl font-semibold text-gray-900">Основні параметри антени та вимірювання</h2>
            <div class="mt-5 grid gap-4 sm:grid-cols-2">
                <div class="border border-gray-200 bg-gray-50 p-4">
                    <h3 class="text-sm font-semibold text-gray-900">КСХН (VSWR) та хвильовий опір (50 Ω)</h3>
                    <p class="mt-1.5 text-xs leading-6 text-gray-700">
                        Коефіцієнт стоячої хвилі за напругою (VSWR) показує якість узгодження антени з фідером номінального хвильового опору <span class="telemetry font-semibold">50 Ω</span>. Значення нижче <span class="telemetry font-semibold">1.5 : 1</span> вважається відмінним, <span class="telemetry font-semibold">1.5–2.0</span> — припустимим, а понад <span class="telemetry font-semibold">2.0</span> викликає помітні втрати на відбиття та ризик перегріву підсилювача.
                    </p>
                </div>

                <div class="border border-gray-200 bg-gray-50 p-4">
                    <h3 class="text-sm font-semibold text-gray-900">Діаграма спрямованості та підсилення (dBi)</h3>
                    <p class="mt-1.5 text-xs leading-6 text-gray-700">
                        Полярна діаграма спрямованості описує розподіл випромінюваної потужності в просторі: вузьку головну пелюстку (ширина променя <span class="telemetry font-semibold">HPBW</span> зменшується зі зростанням діаметра параболи), бокові та задню пелюстки. Коефіцієнт підсилення в <span class="telemetry font-semibold">dBi</span> визначає концентрацію енергії у напрямку Місяця відносно ізотропного випромінювача.
                    </p>
                </div>

                <div class="border border-gray-200 bg-gray-50 p-4">
                    <h3 class="text-sm font-semibold text-gray-900">Види поляризації</h3>
                    <p class="mt-1.5 text-xs leading-6 text-gray-700">
                        Поляризація визначає траєкторію кінця вектора електричного поля <span class="telemetry font-semibold">E</span>: <strong>лінійна</strong> (пряма лінія, вразлива до фарадеївського обертання в іоносфері), <strong>кругова (RHCP/LHCP)</strong> (оптимальна для EME, мінімізує завмирання сигналу) та <strong>еліптична</strong> (проміжний випадок при недосконалому осьовому відношенні опромінювача).
                    </p>
                </div>

                <div class="border border-gray-200 bg-gray-50 p-4">
                    <h3 class="text-sm font-semibold text-gray-900">Види модуляції (AM, FM)</h3>
                    <p class="mt-1.5 text-xs leading-6 text-gray-700">
                        При <strong>амплітудній модуляції (AM)</strong> інформація кодується зміною амплітуди огинаючої при сталій частоті несучої. При <strong>частотній модуляції (FM)</strong> амплітуда стала, а змінюється миттєва частота сигналу. Обидва аналогові методи потребують високого SNR, тому для слабкого місячного відлуння переважно використовують вузькосмугові цифрові режими JT65 та Q65.
                    </p>
                </div>

                <div class="border border-gray-200 bg-gray-50 p-4 sm:col-span-2">
                    <h3 class="text-sm font-semibold text-gray-900">Векторний аналізатор кіл (VNA) та аналізатор спектра</h3>
                    <p class="mt-1.5 text-xs leading-6 text-gray-700">
                        <strong>Векторний аналізатор кіл (VNA)</strong> вимірює амплітудно-фазові параметри ВЧ-тракту, зокрема коефіцієнт відбиття <span class="telemetry font-semibold">S11 (Return Loss, дБ)</span> і резонансну частоту антени біля <span class="telemetry font-semibold">1296.1 МГц</span>. <strong>Частотний аналізатор (аналізатор спектра)</strong> відображає розподіл потужності сигналу за частотою (дБм / МГц), дозволяючи оцінити рівень несучої, ширину смуги модуляції, побічні випромінювання та шумову полицю приймача.
                    </p>
                </div>
            </div>

            {{-- Section 5: Restricted --}}
            <div class="mt-10 mb-2">
                <span class="telemetry inline-flex items-center gap-2 border border-gray-400 bg-gray-100 px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase text-gray-800">
                    <svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                        <rect x="5" y="11" width="14" height="10" rx="1"/>
                        <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
                    </svg>
                    <span>RESTRICTED / РЕЖИМНИЙ ДОСТУП</span>
                </span>
            </div>
            <h2 id="rules" class="scroll-mt-20 text-3xl font-semibold text-gray-900">Регламент операторів</h2>
            @auth
                <p class="mt-4 text-[15px] leading-7 text-gray-700">
                    Бронюйте лише опубліковані майбутні сеанси з вільними місцями. Не перевищуйте capacity.
                    Скасовану заявку можна реактивувати, якщо слот знову вільний. Адміністратор архівує
                    сеанси із заявками замість фізичного видалення.
                </p>
            @else
                <div class="mt-4 border border-gray-300 bg-gray-50 p-6">
                    <div class="flex items-start gap-3">
                        <svg class="mt-0.5 h-5 w-5 shrink-0 text-gray-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                            <rect x="5" y="11" width="14" height="10" rx="1"/>
                            <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
                        </svg>
                        <div>
                            <div class="telemetry text-[10px] font-semibold tracking-[0.18em] uppercase text-gray-500">OPERATOR CLEARANCE REQUIRED</div>
                            <p class="mt-1.5 text-sm leading-relaxed text-gray-700">
                                Режимний матеріал. Увійдіть в акаунт оператора для перегляду технічних параметрів та регламенту.
                            </p>
                            <a href="{{ route('login') }}" class="mt-4 inline-flex items-center gap-2 border border-gray-900 bg-gray-900 px-4 py-2 text-xs font-semibold tracking-[0.14em] uppercase text-white transition hover:bg-black">
                                <span>Увійти в акаунт оператора</span>
                                <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                                    <path d="M5 12h14M13 6l6 6-6 6"/>
                                </svg>
                            </a>
                        </div>
                    </div>
                </div>
            @endauth
        </article>
    </section>

    <section class="bg-[#0B0D12] py-14 text-white">
        <div class="mx-auto max-w-7xl px-4">
            <div class="mb-8 text-[11px] tracking-[0.22em] text-white/50">FEATURED</div>
            <div class="grid gap-6 md:grid-cols-3">
                @php
                    $featured = [
                        [
                            'img' => 'images/antenna-featured-1.jpg',
                            'read' => '4 MIN READ',
                            'title' => 'Як читати водоспад JT65',
                            'restricted' => false,
                        ],
                        [
                            'img' => 'images/antenna-featured-2.jpg',
                            'read' => '6 MIN READ',
                            'title' => 'Доплер для Києва',
                            'restricted' => true,
                        ],
                        [
                            'img' => 'images/antenna-featured-3.jpg',
                            'read' => '3 MIN READ',
                            'title' => 'Бронювання інженерного доступу',
                            'restricted' => true,
                        ],
                    ];
                @endphp
                @foreach ($featured as $i => $card)
                    <button type="button" class="group cursor-pointer text-left" @click="modal = {{ $i }}">
                        <div class="mb-4 overflow-hidden">
                            <img src="{{ asset($card['img']) }}" alt="" class="h-44 w-full object-cover transition duration-300 group-hover:scale-[1.02]">
                        </div>
                        <div class="telemetry text-[10px] tracking-[0.16em] text-white/50">{{ $card['read'] }}</div>
                        @if ($card['restricted'])
                            <div class="telemetry mt-2 inline-flex items-center gap-1.5 border border-[var(--color-dsn-warn)]/50 bg-[var(--color-dsn-warn)]/10 px-2 py-0.5 text-[10px] tracking-[0.14em] uppercase text-[var(--color-dsn-warn)]">
                                <svg class="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                                    <rect x="5" y="11" width="14" height="10" rx="1"/>
                                    <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
                                </svg>
                                <span>RESTRICTED / РЕЖИМНИЙ ДОСТУП</span>
                            </div>
                        @else
                            <div class="telemetry mt-2 inline-flex items-center gap-1.5 border border-[var(--color-dsn-accent)]/40 bg-[var(--color-dsn-accent)]/10 px-2 py-0.5 text-[10px] tracking-[0.14em] uppercase text-[var(--color-dsn-accent)]">
                                <span class="led led-ok"></span>
                                <span>PUBLIC / ВІДКРИТИЙ ДОСТУП</span>
                            </div>
                        @endif
                        <h3 class="mt-3 text-lg font-medium group-hover:text-white">{{ $card['title'] }}</h3>
                    </button>
                @endforeach
            </div>
        </div>

        <div
            x-show="modal !== null"
            x-transition.opacity
            class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
            style="display: none;"
            @keydown.escape.window="modal = null"
        >
            <div class="w-full max-w-lg border border-white/20 bg-[#0B0D12] p-6" @click.outside="modal = null">
                <template x-if="modal === 0">
                    <div>
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="telemetry text-[10px] tracking-[0.16em] text-white/50">4 MIN READ</span>
                            <span class="telemetry inline-flex items-center gap-1.5 border border-[var(--color-dsn-accent)]/40 bg-[var(--color-dsn-accent)]/10 px-2 py-0.5 text-[10px] tracking-[0.14em] uppercase text-[var(--color-dsn-accent)]">
                                <span class="led led-ok"></span>
                                <span>PUBLIC / ВІДКРИТИЙ ДОСТУП</span>
                            </span>
                        </div>
                        <h3 class="mt-3 text-xl font-medium">Як читати водоспад JT65</h3>
                        <p class="mt-3 text-sm leading-relaxed text-white/75">Смуги, тони та типові артефакти на Canvas-спектрограмі LunarNode. Перемикайте JT65 / Q65 / CW і порівнюйте 2D waterfall із 3D spectrum.</p>
                    </div>
                </template>
                <template x-if="modal === 1">
                    <div>
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="telemetry text-[10px] tracking-[0.16em] text-white/50">6 MIN READ</span>
                            <span class="telemetry inline-flex items-center gap-1.5 border border-[var(--color-dsn-warn)]/50 bg-[var(--color-dsn-warn)]/10 px-2 py-0.5 text-[10px] tracking-[0.14em] uppercase text-[var(--color-dsn-warn)]">
                                <svg class="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                                    <rect x="5" y="11" width="14" height="10" rx="1"/>
                                    <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
                                </svg>
                                <span>RESTRICTED / РЕЖИМНИЙ ДОСТУП</span>
                            </span>
                        </div>
                        <h3 class="mt-3 text-xl font-medium">Доплер для Києва</h3>
                        @auth
                            <p class="mt-3 text-sm leading-relaxed text-white/75">Чому зсув частоти змінюється протягом сеансу і як користуватися таблицею корекції після бронювання слоту.</p>
                        @else
                            <div class="mt-4 border border-[var(--color-dsn-line)] bg-black/50 p-4">
                                <div class="flex items-start gap-3">
                                    <svg class="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-dsn-warn)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                                        <rect x="5" y="11" width="14" height="10" rx="1"/>
                                        <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
                                    </svg>
                                    <div>
                                        <p class="text-sm leading-relaxed text-white/80">
                                            Режимний матеріал. Увійдіть в акаунт оператора для перегляду технічних параметрів та регламенту.
                                        </p>
                                        <a href="{{ route('login') }}" class="btn-primary mt-4">Увійти в акаунт оператора</a>
                                    </div>
                                </div>
                            </div>
                        @endauth
                    </div>
                </template>
                <template x-if="modal === 2">
                    <div>
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="telemetry text-[10px] tracking-[0.16em] text-white/50">3 MIN READ</span>
                            <span class="telemetry inline-flex items-center gap-1.5 border border-[var(--color-dsn-warn)]/50 bg-[var(--color-dsn-warn)]/10 px-2 py-0.5 text-[10px] tracking-[0.14em] uppercase text-[var(--color-dsn-warn)]">
                                <svg class="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                                    <rect x="5" y="11" width="14" height="10" rx="1"/>
                                    <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
                                </svg>
                                <span>RESTRICTED / РЕЖИМНИЙ ДОСТУП</span>
                            </span>
                        </div>
                        <h3 class="mt-3 text-xl font-medium">Бронювання інженерного доступу</h3>
                        @auth
                            <p class="mt-3 text-sm leading-relaxed text-white/75">Що саме відкривається після слоту: SDR, логи, конфігураційний дамп. Адмін бачить блок без бронювання.</p>
                        @else
                            <div class="mt-4 border border-[var(--color-dsn-line)] bg-black/50 p-4">
                                <div class="flex items-start gap-3">
                                    <svg class="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-dsn-warn)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                                        <rect x="5" y="11" width="14" height="10" rx="1"/>
                                        <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
                                    </svg>
                                    <div>
                                        <p class="text-sm leading-relaxed text-white/80">
                                            Режимний матеріал. Увійдіть в акаунт оператора для перегляду технічних параметрів та регламенту.
                                        </p>
                                        <a href="{{ route('login') }}" class="btn-primary mt-4">Увійти в акаунт оператора</a>
                                    </div>
                                </div>
                            </div>
                        @endauth
                    </div>
                </template>
                <button type="button" class="btn-ghost mt-6 cursor-pointer" @click="modal = null">Закрити</button>
            </div>
        </div>
    </section>

    <section class="border-t border-[var(--color-dsn-line)] bg-[#080a0f] py-12 text-white">
        <div class="mx-auto max-w-7xl px-4">
            <div class="mb-6 max-w-4xl">
                <div class="telemetry text-[11px] tracking-[0.22em] uppercase text-white/50">ІСТОРІЯ ПРОЄКТУ // КПІ ІМ. ІГОРЯ СІКОРСЬКОГО</div>
                <p class="mt-3 text-sm leading-relaxed text-white/80">
                    Проєкт <strong class="font-semibold text-white">LunarNode</strong> виник як навчально-дослідницька ініціатива на стику спеціального зв’язку та радіотехніки в КПІ ім. Ігоря Сікорського. Метою розробки стало поєднання інженерної естетики реальних систем космічного зв’язку з інтерактивним моделюванням каналу Earth–Moon–Earth, цифровою обробкою слабких сигналів та практичним плануванням операторських сеансів.
                </p>
            </div>
            <div class="grid gap-6 md:grid-cols-2">
                <a
                    href="https://iscip.kpi.ua/"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="group flex items-start gap-5 border border-[var(--color-dsn-line)] bg-[#0B0D12] p-5 transition hover:border-white/35"
                >
                    <span class="inline-flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white/95 p-1.5 shadow-sm ring-1 ring-white/25 transition group-hover:scale-105 group-hover:bg-white">
                        <img
                            src="{{ asset('images/logos/iszzi-kpi.jpg') }}"
                            alt="ІСЗЗІ КПІ"
                            class="h-full w-full rounded-full object-contain"
                        >
                    </span>
                    <div>
                        <div class="telemetry text-[10px] tracking-[0.16em] uppercase text-[var(--color-dsn-accent)]">ІСЗЗІ КПІ // iscip.kpi.ua</div>
                        <h3 class="mt-1 text-base font-semibold leading-snug tracking-tight text-white group-hover:underline">Інститут спеціального зв'язку та захисту інформації Національного технічного університету України "Київський політехнічний інститут імені Ігоря Сікорського"</h3>
                        <p class="mt-2 text-xs leading-relaxed text-white/75">
                            Інститут є військовим навчальним підрозділом технічного університету Європейського зразка – Національного технічного університету України “Київський політехнічний інститут імені Ігоря Сікорського” зі статусом закладу освіти Державної служби спеціального зв’язку та захисту інформації України.
                        </p>
                    </div>
                </a>

                <a
                    href="https://rtf.kpi.ua/"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="group flex items-start gap-5 border border-[var(--color-dsn-line)] bg-[#0B0D12] p-5 transition hover:border-white/35"
                >
                    <span class="inline-flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white/95 p-1.5 shadow-sm ring-1 ring-white/25 transition group-hover:scale-105 group-hover:bg-white">
                        <img
                            src="{{ asset('images/logos/rtf-kpi.jpg') }}"
                            alt="Радіотехнічний факультет КПІ"
                            class="h-full w-full rounded-full object-contain"
                        >
                    </span>
                    <div>
                        <div class="telemetry text-[10px] tracking-[0.16em] uppercase text-[var(--color-dsn-accent)]">РТФ КПІ // rtf.kpi.ua</div>
                        <h3 class="mt-1 text-base font-semibold leading-snug tracking-tight text-white group-hover:underline">Радіотехнічний факультет Національного технічного університету України “Київський політехнічний інститут імені Ігоря Сікорського”</h3>
                        <p class="mt-2 text-xs leading-relaxed text-white/75">
                            РТФ готує інженерів для сфери радіотехніки, електроніки, телекомунікацій та приладобудування.
                        </p>
                    </div>
                </a>
            </div>
        </div>
    </section>
</div>
@endsection
