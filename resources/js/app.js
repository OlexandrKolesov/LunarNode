import Alpine from 'alpinejs';

window.Alpine = Alpine;

document.addEventListener('alpine:init', () => {
    Alpine.store('splash', {
        forceShow: false,
        show() {
            this.forceShow = true;
            window.dispatchEvent(new CustomEvent('lunarnode:show-splash'));
        },
    });
});

Alpine.start();

window.lunarnodeLinkBudget = function () {
    return {
        diameter: 3.2,
        power: 100,
        pathLoss: 252,
        mode: 'JT65',
        vswr: 1.15,
        z0: 50,
        polarization: 'circular',
        init() {
            const emit = () => this.dispatchUpdate();
            ['diameter', 'power', 'pathLoss', 'mode', 'vswr', 'z0', 'polarization'].forEach((prop) => {
                this.$watch(prop, emit);
            });
            emit();
        },
        setMode(nextMode) {
            if (['JT65', 'Q65', 'CW', 'AM', 'FM'].includes(nextMode)) {
                this.mode = nextMode;
            }
        },
        setPolarization(nextPol) {
            if (['linear', 'circular', 'elliptical'].includes(nextPol)) {
                this.polarization = nextPol;
            }
        },
        dispatchUpdate() {
            const detail = {
                diameter: Number(this.diameter),
                power: Number(this.power),
                pathLoss: Number(this.pathLoss),
                mode: this.mode,
                vswr: Number(this.vswr),
                z0: Number(this.z0),
                polarization: this.polarization,
                wavelength: this.wavelength,
                gain: this.gain,
                hpbw: this.hpbw,
                gamma: this.gamma,
                returnLossDb: this.returnLossDb,
                mismatchLossDb: this.mismatchLossDb,
                zIn: this.zIn,
                vswrStatus: this.vswrStatus,
                polLossDb: this.polLossDb,
                eirp: this.eirp,
                snr: this.snr,
                rxPowerDbm: this.rxPowerDbm,
                threshold: this.modeThreshold,
                margin: this.snrMargin,
            };
            window.__lunarnodeDspState = detail;
            window.dispatchEvent(new CustomEvent('lunarnode:dsp-update', { detail }));
        },
        get wavelength() {
            return 0.299792458 / 1.2961;
        },
        get gain() {
            const efficiency = 0.55;
            return 10 * Math.log10(efficiency * Math.pow((Math.PI * this.diameter) / this.wavelength, 2));
        },
        get hpbw() {
            return 70 * (this.wavelength / Math.max(0.5, this.diameter));
        },
        get gamma() {
            const s = Math.max(1.0, Number(this.vswr));
            return (s - 1) / (s + 1);
        },
        get returnLossDb() {
            return this.gamma <= 0.0001 ? -60 : 20 * Math.log10(this.gamma);
        },
        get mismatchLossDb() {
            return -10 * Math.log10(Math.max(0.01, 1 - this.gamma * this.gamma));
        },
        get zIn() {
            return Number(this.z0) * Number(this.vswr);
        },
        get vswrStatus() {
            const s = Number(this.vswr);
            if (s < 1.5) return 'ok';
            if (s <= 2.0) return 'warn';
            return 'danger';
        },
        get vswrLabel() {
            if (this.vswrStatus === 'ok') return 'НОРМА (< 1.5)';
            if (this.vswrStatus === 'warn') return 'ПРИПУСТИМО (1.5–2.0)';
            return 'РОЗУЗГОДЖЕННЯ (> 2.0)';
        },
        get polLossDb() {
            if (this.polarization === 'circular') return 0.3;
            if (this.polarization === 'elliptical') return 1.8;
            return 3.5;
        },
        get polarizationLabel() {
            if (this.polarization === 'circular') return 'Кругова (RHCP/LHCP)';
            if (this.polarization === 'elliptical') return 'Еліптична';
            return 'Лінійна';
        },
        get eirp() {
            return 10 * Math.log10(this.power) + this.gain - this.mismatchLossDb;
        },
        get snr() {
            const noiseFloor = -174 + 10 * Math.log10(2500) + 1.5;
            return this.eirp - this.pathLoss - this.polLossDb - noiseFloor - 30;
        },
        get rxPowerDbm() {
            return this.eirp + 30 - this.pathLoss + this.gain - this.polLossDb;
        },
        get modeThreshold() {
            if (this.mode === 'Q65') return -26;
            if (this.mode === 'JT65') return -24;
            if (this.mode === 'CW') return -15;
            if (this.mode === 'FM') return 6;
            return 10; // AM
        },
        get snrMargin() {
            return this.snr - this.modeThreshold;
        },
        get digitalConclusion() {
            const margin = this.snrMargin;
            const modDesc = this.mode === 'JT65'
                ? 'JT65 (65-тонова FSK з синхротоном і корекцією помилок Reed-Solomon)'
                : this.mode === 'Q65'
                    ? 'Q65 (високонадійне QRA-кодування, оптимізоване під доплерівське розширення EME)'
                    : this.mode === 'CW'
                        ? 'CW (телеграфна маніпуляція Морзе, вузька смуга, вища вимога до SNR)'
                        : this.mode === 'AM'
                            ? 'AM (аналогова амплітудна модуляція — дві бічні смуги + несуча, великі енергетичні витрати)'
                            : 'FM (аналогова частотна модуляція — стала огинаюча, розширений спектр, поріг захоплення вищий)';
            const status = margin >= 4
                ? `Стабільне відновлення сигналу (запас +${margin.toFixed(1)} дБ над порогом ${this.modeThreshold} дБ).`
                : margin >= 0
                    ? `Прийом на межі чутливості (запас +${margin.toFixed(1)} дБ над порогом ${this.modeThreshold} дБ): рекомендовано синхронізацію UTC та точне наведення.`
                    : (this.mode === 'AM' || this.mode === 'FM')
                        ? `Аналогова модуляція ${this.mode} неефективна для слабкого місячного відлуння (дефіцит ${Math.abs(margin).toFixed(1)} дБ відносно порогу ${this.modeThreshold} дБ). Для EME перейдіть на вузькосмугові цифрові режими JT65 або Q65.`
                        : `Декодування ускладнене (дефіцит ${Math.abs(margin).toFixed(1)} дБ відносно порогу ${this.modeThreshold} дБ): збільште діаметр антени або перейдіть у режим Q65.`;
            return `Режим ${modDesc}. Поточний SNR становить ${this.snr.toFixed(1)} дБ. ${status}`;
        },
        get analyzerConclusion() {
            const snr = this.snr;
            const margin = this.snrMargin;
            const w0Note = this.mode === 'AM'
                ? 'У каналі W0 чітко спостерігається синусоїдальна амплітудна огинаюча при сталій частоті несучої.'
                : this.mode === 'FM'
                    ? 'У каналі W0 амплітуда несучої залишається сталою, а миттєва частота заповнення змінюється за законом модуляції.'
                    : snr >= -15
                        ? 'Канал W0 фіксує виражену гармонічну огинаючу над рівнем теплового шуму.'
                        : snr >= -24
                            ? 'Канал W0 показує помірну модуляційну огинаючу з помітним шумовим п’єдесталом.'
                            : 'Канал W0 працює у режимі слабкого сигналу: амплітуда несучої близька до шумів ефіру.';
            const w1Note = margin >= 0
                ? `Канал W1 (шкала 0.0–4.95) демонструє стійке наростання відфільтрованого сигналу при EIRP ${this.eirp.toFixed(1)} дБВт і втратах траси ${this.pathLoss.toFixed(1)} дБ.`
                : `Канал W1 (шкала 0.0–4.95) виявляє недостатній приріст амплітуди при втратах траси ${this.pathLoss.toFixed(1)} дБ — підсильте TX або зменште втрати ВЧ-тракту.`;
            return `${w0Note} ${w1Note}`;
        },
        get rfConclusion() {
            const s = Number(this.vswr);
            const vswrNote = this.vswrStatus === 'ok'
                ? `Узгодження ВЧ-тракту відмінне: VSWR ${s.toFixed(2)}:1 (норма < 1.5), зворотні втрати S11 = ${this.returnLossDb.toFixed(1)} дБ, вхідний опір ${this.zIn.toFixed(1)} Ω відносно номіналу ${this.z0} Ω (втрати розузгодження ${this.mismatchLossDb.toFixed(2)} дБ).`
                : this.vswrStatus === 'warn'
                    ? `Узгодження задовільне: VSWR ${s.toFixed(2)}:1 (діапазон 1.5–2.0), S11 = ${this.returnLossDb.toFixed(1)} дБ, Z_in = ${this.zIn.toFixed(1)} Ω при Z0 = ${this.z0} Ω. Рекомендується підлаштування узгоджувального вузла опромінювача (втрати ${this.mismatchLossDb.toFixed(2)} дБ).`
                    : `Критичне розузгодження тракту: VSWR ${s.toFixed(2)}:1 (> 2.0), S11 = ${this.returnLossDb.toFixed(1)} дБ, Z_in = ${this.zIn.toFixed(1)} Ω при Z0 = ${this.z0} Ω! Значна відбита хвиля (втрати ${this.mismatchLossDb.toFixed(2)} дБ) знижує EIRP і загрожує вихідному каскаду підсилювача.`;

            const polNote = this.polarization === 'circular'
                ? `Кругова поляризація (RHCP/LHCP) є оптимальною для EME: вона компенсує фарадеївське обертання площини поляризації в іоносфері Землі (втрати мінімальні: ${this.polLossDb.toFixed(1)} дБ).`
                : this.polarization === 'elliptical'
                    ? `Еліптична поляризація частково знижує залежність від фарадеївського обертання, але вносить додаткові втрати ${this.polLossDb.toFixed(1)} дБ; для стабільного EME доцільно наблизити осьове відношення до кругової (RHCP/LHCP).`
                    : `Лінійна поляризація чутлива до фарадеївського обертання в іоносфері Землі — можливе глибоке завмирання сигналу (орієнтовні втрати ${this.polLossDb.toFixed(1)} дБ). Для EME-зв’язку рекомендовано кругову поляризацію.`;

            const modNote = (this.mode === 'AM' || this.mode === 'FM')
                ? `Вибрана аналогова модуляція ${this.mode} потребує широкої смуги та високого SNR (поріг ${this.modeThreshold} дБ), тому не підходить для слабкого місячного відлуння без гігантських антен (25+ м). Обирайте JT65 або Q65.`
                : `Вузькосмуговий режим ${this.mode} (поріг ${this.modeThreshold} дБ) оптимальний для EME: енергія концентрується у вузькій смузі, що забезпечує прийом нижче рівня шуму в смузі 2.5 кГц.`;

            return `${vswrNote} ${polNote} ${modNote}`;
        },
        get budgetConclusion() {
            const margin = this.snrMargin;
            const d = Number(this.diameter).toFixed(1);
            const p = Number(this.power).toFixed(0);
            const pl = Number(this.pathLoss).toFixed(1);
            const vswrTag = `VSWR ${Number(this.vswr).toFixed(2)}:1 (Z0 = ${this.z0} Ω, Z_in = ${this.zIn.toFixed(1)} Ω)`;
            const verdict = margin >= 6
                ? 'Запас енергетичного бюджету достатній для впевненого EME-зв’язку.'
                : margin >= 0
                    ? 'Енергетичний бюджет позитивний, але запас мінімальний для складних умов прийому.'
                    : 'Запас енергетичного бюджету від’ємний — декодування слабкого EME-сигналу не гарантується.';
            const rec = margin < 0
                ? (this.mode === 'AM' || this.mode === 'FM'
                    ? `Перейдіть із ${this.mode} на цифрові режими Q65/JT65 (виграш до 30–36 дБ), використовуйте кругову поляризацію та VSWR < 1.5.`
                    : this.mode === 'CW'
                        ? 'Перейдіть із CW на Q65 або JT65 (виграш до +9–11 дБ), оптимізуйте VSWR і кругову поляризацію.'
                        : `Збільште діаметр антени вище ${d} м або потужність понад ${p} Вт, а також утримуйте кругову поляризацію й VSWR < 1.5.`)
                : `Конфігурація (${d} м, ${p} Вт, ${pl} дБ, ${this.polarizationLabel}, ${vswrTag}) збалансована для роботи у режимі ${this.mode}.`;
            return `${verdict} Gain: ${this.gain.toFixed(1)} dBi, HPBW: ${this.hpbw.toFixed(1)}°, EIRP: ${this.eirp.toFixed(1)} dBW, втрати поляризації: ${this.polLossDb.toFixed(1)} dB, SNR: ${this.snr.toFixed(1)} dB (поріг ${this.mode}: ${this.modeThreshold} dB, запас: ${margin >= 0 ? '+' : ''}${margin.toFixed(1)} dB). ${rec}`;
        },
    };
};
