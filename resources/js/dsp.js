function syncHiDpiCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(200, Math.floor(canvas.clientWidth || canvas.width));
    const h = Math.max(140, Math.floor(canvas.clientHeight || canvas.height));
    const targetW = Math.floor(w * dpr);
    const targetH = Math.floor(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
    }
    return { w, h, dpr };
}

function getDigitalBitSequence(mode) {
    if (mode === 'Q65') {
        return [
            { t0: 0.00, t1: 0.05, v: 1 }, { t0: 0.05, t1: 0.09, v: 0 },
            { t0: 0.09, t1: 0.14, v: 1 }, { t0: 0.14, t1: 0.18, v: 0 },
            { t0: 0.18, t1: 0.25, v: 1 }, { t0: 0.25, t1: 0.31, v: 0 },
            { t0: 0.31, t1: 0.36, v: 1 }, { t0: 0.36, t1: 0.40, v: 0 },
            { t0: 0.40, t1: 0.47, v: 1 }, { t0: 0.47, t1: 0.52, v: 0 },
            { t0: 0.52, t1: 0.57, v: 1 }, { t0: 0.57, t1: 0.61, v: 0 },
            { t0: 0.61, t1: 0.66, v: 1 }, { t0: 0.66, t1: 0.72, v: 0 },
            { t0: 0.72, t1: 0.79, v: 1 }, { t0: 0.79, t1: 0.84, v: 0 },
            { t0: 0.84, t1: 0.90, v: 1 }, { t0: 0.90, t1: 0.94, v: 0 },
            { t0: 0.94, t1: 1.00, v: 1 },
        ];
    }
    if (mode === 'CW') {
        return [
            { t0: 0.00, t1: 0.08, v: 0 }, { t0: 0.08, t1: 0.14, v: 1 },
            { t0: 0.14, t1: 0.28, v: 0 }, { t0: 0.28, t1: 0.46, v: 1 },
            { t0: 0.46, t1: 0.53, v: 0 }, { t0: 0.53, t1: 0.71, v: 1 },
            { t0: 0.71, t1: 0.84, v: 0 }, { t0: 0.84, t1: 0.90, v: 1 },
            { t0: 0.90, t1: 1.00, v: 0 },
        ];
    }
    if (mode === 'AM') {
        // Envelope threshold pulses derived from sinusoidal AM wave
        return [
            { t0: 0.00, t1: 0.12, v: 0 }, { t0: 0.12, t1: 0.38, v: 1 },
            { t0: 0.38, t1: 0.62, v: 0 }, { t0: 0.62, t1: 0.88, v: 1 },
            { t0: 0.88, t1: 1.00, v: 0 },
        ];
    }
    if (mode === 'FM') {
        // Varying pulse density representing FM instantaneous frequency deviation
        return [
            { t0: 0.00, t1: 0.08, v: 1 }, { t0: 0.08, t1: 0.16, v: 0 },
            { t0: 0.16, t1: 0.21, v: 1 }, { t0: 0.21, t1: 0.26, v: 0 },
            { t0: 0.26, t1: 0.295, v: 1 }, { t0: 0.295, t1: 0.33, v: 0 },
            { t0: 0.33, t1: 0.365, v: 1 }, { t0: 0.365, t1: 0.40, v: 0 },
            { t0: 0.40, t1: 0.45, v: 1 }, { t0: 0.45, t1: 0.50, v: 0 },
            { t0: 0.50, t1: 0.59, v: 1 }, { t0: 0.59, t1: 0.68, v: 0 },
            { t0: 0.68, t1: 0.78, v: 1 }, { t0: 0.78, t1: 0.88, v: 0 },
            { t0: 0.88, t1: 0.94, v: 1 }, { t0: 0.94, t1: 1.00, v: 0 },
        ];
    }
    return [
        { t0: 0.00, t1: 0.10, v: 1 }, { t0: 0.10, t1: 0.18, v: 0 },
        { t0: 0.18, t1: 0.26, v: 1 }, { t0: 0.26, t1: 0.36, v: 0 },
        { t0: 0.36, t1: 0.48, v: 1 }, { t0: 0.48, t1: 0.56, v: 0 },
        { t0: 0.56, t1: 0.64, v: 1 }, { t0: 0.64, t1: 0.76, v: 0 },
        { t0: 0.76, t1: 0.88, v: 1 }, { t0: 0.88, t1: 1.00, v: 0 },
    ];
}

function sampleDigital(seq, tNorm) {
    for (let i = 0; i < seq.length; i++) {
        if (tNorm >= seq[i].t0 && tNorm <= seq[i].t1) {
            return seq[i].v;
        }
    }
    return 0;
}

function renderDigitalSignal(canvas, state, nowSec) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { w, h, dpr } = syncHiDpiCanvas(canvas);

    ctx.save();
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#05070a';
    ctx.fillRect(0, 0, w, h);

    const padLeft = 60;
    const padRight = 20;
    const padTop = 18;
    const padBottom = 38;
    const plotW = w - padLeft - padRight;
    const plotH = h - padTop - padBottom;

    const yMin = -0.5;
    const yMax = 1.5;
    const mapY = (val) => padTop + ((yMax - val) / (yMax - yMin)) * plotH;
    const mapX = (t) => padLeft + t * plotW;

    ctx.fillStyle = '#080c13';
    ctx.fillRect(padLeft, padTop, plotW, plotH);

    ctx.font = '10px "JetBrains Mono", monospace';
    [-0.5, 0.0, 0.5, 1.0, 1.5].forEach((yv) => {
        const py = mapY(yv);
        ctx.strokeStyle = yv === 0 || yv === 1 ? '#1e293b' : '#111826';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padLeft, py);
        ctx.lineTo(padLeft + plotW, py);
        ctx.stroke();

        ctx.strokeStyle = '#64748b';
        ctx.beginPath();
        ctx.moveTo(padLeft - 4, py);
        ctx.lineTo(padLeft, py);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'right';
        ctx.fillText(yv.toFixed(2), padLeft - 8, py + 3.5);
    });

    [0.0, 0.2, 0.4, 0.6, 0.8, 1.0].forEach((tv) => {
        const px = mapX(tv);
        ctx.strokeStyle = '#141d2b';
        ctx.beginPath();
        ctx.moveTo(px, padTop);
        ctx.lineTo(px, padTop + plotH);
        ctx.stroke();

        ctx.strokeStyle = '#64748b';
        ctx.beginPath();
        ctx.moveTo(px, padTop + plotH);
        ctx.lineTo(px, padTop + plotH + 4);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'center';
        ctx.fillText(tv.toFixed(1), px, padTop + plotH + 17);
    });

    ctx.strokeStyle = '#243042';
    ctx.strokeRect(padLeft, padTop, plotW, plotH);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 10.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Time', padLeft + plotW / 2, h - 6);

    ctx.save();
    ctx.translate(14, padTop + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Amplitude', 0, 0);
    ctx.restore();

    const noiseAmp = Math.max(0.012, Math.min(0.11, (10 - state.margin) * 0.006));
    const seq = getDigitalBitSequence(state.mode);
    const scrollPhase = (nowSec * 0.08) % 1;

    ctx.save();
    ctx.beginPath();
    ctx.rect(padLeft, padTop, plotW, plotH);
    ctx.clip();

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    let prevIdeal = sampleDigital(seq, scrollPhase);
    ctx.moveTo(padLeft, mapY(prevIdeal));
    for (let px = 1; px <= plotW; px++) {
        const tn = ((px / plotW) + scrollPhase) % 1;
        const val = sampleDigital(seq, tn);
        if (val !== prevIdeal) {
            ctx.lineTo(padLeft + px, mapY(prevIdeal));
            ctx.lineTo(padLeft + px, mapY(val));
            prevIdeal = val;
        } else {
            ctx.lineTo(padLeft + px, mapY(val));
        }
    }
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = state.mode === 'AM' ? '#f97316' : state.mode === 'FM' ? '#38bdf8' : '#3ddc97';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    let prevVal = sampleDigital(seq, scrollPhase);
    for (let px = 0; px <= plotW; px++) {
        const tn = ((px / plotW) + scrollPhase) % 1;
        const ideal = sampleDigital(seq, tn);
        const ripple = noiseAmp * (
            Math.sin(px * 0.42 + nowSec * 8) * 0.55 +
            Math.cos(px * 1.15 - nowSec * 12) * 0.45
        );
        const y = mapY(ideal + ripple);
        if (px === 0) {
            ctx.moveTo(padLeft + px, y);
        } else if (ideal !== prevVal) {
            ctx.lineTo(padLeft + px, mapY(prevVal + ripple));
            ctx.lineTo(padLeft + px, y);
            prevVal = ideal;
        } else {
            ctx.lineTo(padLeft + px, y);
        }
    }
    ctx.stroke();

    ctx.restore();
    ctx.restore();
}

function renderChannelW0(canvas, state, nowSec) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { w, h, dpr } = syncHiDpiCanvas(canvas);

    ctx.save();
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#05070a';
    ctx.fillRect(0, 0, w, h);

    const padLeft = 50;
    const padRight = 14;
    const padTop = 22;
    const padBottom = 34;
    const plotW = w - padLeft - padRight;
    const plotH = h - padTop - padBottom;

    const ampScale = Math.max(0.5, Math.min(1.0, (state.eirp - 22) / 48));
    const yMin = -1.2;
    const yMax = 1.2;
    const mapY = (v) => padTop + ((yMax - v) / (yMax - yMin)) * plotH;

    ctx.fillStyle = '#080c13';
    ctx.fillRect(padLeft, padTop, plotW, plotH);

    [-1.0, -0.5, 0.0, 0.5, 1.0].forEach((yv) => {
        const py = mapY(yv);
        ctx.strokeStyle = yv === 0 ? '#1e293b' : '#111826';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padLeft, py);
        ctx.lineTo(padLeft + plotW, py);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '9px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(yv.toFixed(1), padLeft - 6, py + 3);
    });

    [0.0, 0.25, 0.5, 0.75, 1.0].forEach((tv) => {
        const px = padLeft + tv * plotW;
        ctx.strokeStyle = '#141d2b';
        ctx.beginPath();
        ctx.moveTo(px, padTop);
        ctx.lineTo(px, padTop + plotH);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '9px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(tv.toFixed(2), px, padTop + plotH + 14);
    });

    ctx.strokeStyle = '#243042';
    ctx.strokeRect(padLeft, padTop, plotW, plotH);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Time (s)', padLeft + plotW / 2, h - 5);

    const envPointsUpper = [];
    const envPointsLower = [];
    let vMin = Infinity;
    let vMax = -Infinity;

    ctx.save();
    ctx.beginPath();
    ctx.rect(padLeft, padTop, plotW, plotH);
    ctx.clip();

    ctx.strokeStyle = state.mode === 'AM' ? '#f97316' : '#38bdf8';
    ctx.lineWidth = 1.45;
    ctx.beginPath();

    for (let px = 0; px <= plotW; px++) {
        const t = px / plotW;
        let env;
        let val;

        if (state.mode === 'AM') {
            // Classic AM: constant carrier frequency, deep sinusoidal envelope (15%..100%)
            env = 0.58 * (1 + 0.78 * Math.sin(2 * Math.PI * 2.0 * t - nowSec * 1.6));
            val = env * Math.sin(2 * Math.PI * 36 * t - nowSec * 7.2);
        } else if (state.mode === 'FM') {
            // Classic FM: flat constant amplitude envelope, varying instantaneous carrier frequency
            env = 0.88;
            const modIntegral = -Math.cos(2 * Math.PI * 2.0 * t - nowSec * 1.5);
            const fmPhase = 2 * Math.PI * 26 * t + 7.2 * modIntegral - nowSec * 6.0;
            val = env * Math.sin(fmPhase);
        } else {
            const carrierFreq = state.mode === 'Q65' ? 42 : state.mode === 'CW' ? 24 : 32;
            const modFreq = state.mode === 'Q65' ? 3.0 : state.mode === 'CW' ? 1.5 : 2.2;
            env = ampScale * (0.48 + 0.44 * Math.sin(2 * Math.PI * modFreq * t - nowSec * 1.4));
            val = env * Math.sin(2 * Math.PI * carrierFreq * t - nowSec * 6.5);
        }

        if (val < vMin) vMin = val;
        if (val > vMax) vMax = val;
        envPointsUpper.push({ x: padLeft + px, y: mapY(env) });
        envPointsLower.push({ x: padLeft + px, y: mapY(-env) });
        if (px === 0) ctx.moveTo(padLeft + px, mapY(val));
        else ctx.lineTo(padLeft + px, mapY(val));
    }
    ctx.stroke();

    ctx.strokeStyle = state.mode === 'FM' ? 'rgba(61, 220, 151, 0.85)' : 'rgba(249, 115, 22, 0.85)';
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    envPointsUpper.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();
    ctx.beginPath();
    envPointsLower.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = 'rgba(61, 220, 151, 0.35)';
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(padLeft, mapY(vMax));
    ctx.lineTo(padLeft + plotW, mapY(vMax));
    ctx.moveTo(padLeft, mapY(vMin));
    ctx.lineTo(padLeft + plotW, mapY(vMin));
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();

    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = state.mode === 'AM' ? '#f97316' : '#38bdf8';
    ctx.fillText(`W0 (${state.mode})`, padLeft, 14);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`min ${vMin.toFixed(2)}  |  max ${vMax.toFixed(2)}`, padLeft + plotW, 14);

    ctx.restore();
}

function renderChannelW1(canvas, state, nowSec) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { w, h, dpr } = syncHiDpiCanvas(canvas);

    ctx.save();
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#05070a';
    ctx.fillRect(0, 0, w, h);

    const padLeft = 50;
    const padRight = 16;
    const padTop = 22;
    const padBottom = 34;
    const plotW = w - padLeft - padRight;
    const plotH = h - padTop - padBottom;

    const xMax = 4.95;
    const yMin = -1.2;
    const yMax = 1.2;
    const mapY = (v) => padTop + ((yMax - v) / (yMax - yMin)) * plotH;
    const mapX = (xv) => padLeft + (xv / xMax) * plotW;

    ctx.fillStyle = '#080c13';
    ctx.fillRect(padLeft, padTop, plotW, plotH);

    [-1.0, -0.5, 0.0, 0.5, 1.0].forEach((yv) => {
        const py = mapY(yv);
        ctx.strokeStyle = yv === 0 ? '#1e293b' : '#111826';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padLeft, py);
        ctx.lineTo(padLeft + plotW, py);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '9px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(yv.toFixed(1), padLeft - 6, py + 3);
    });

    [0.0, 1.0, 2.0, 3.0, 4.0, 4.95].forEach((xv) => {
        const px = mapX(xv);
        ctx.strokeStyle = '#141d2b';
        ctx.beginPath();
        ctx.moveTo(px, padTop);
        ctx.lineTo(px, padTop + plotH);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '9px "JetBrains Mono", monospace';
        ctx.textAlign = xv === 4.95 ? 'right' : xv === 0 ? 'left' : 'center';
        ctx.fillText(xv === 4.95 ? '4.95' : xv.toFixed(1), px, padTop + plotH + 14);
    });

    ctx.strokeStyle = '#243042';
    ctx.strokeRect(padLeft, padTop, plotW, plotH);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Time (s)', padLeft + plotW / 2, h - 5);

    const snrFactor = Math.max(0.45, Math.min(1.0, (state.margin + 18) / 28));
    const noiseLevel = Math.max(0.012, Math.min(0.14, (6 - state.margin) * 0.006));

    ctx.save();
    ctx.beginPath();
    ctx.rect(padLeft, padTop, plotW, plotH);
    ctx.clip();

    ctx.strokeStyle = 'rgba(61, 220, 151, 0.35)';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let px = 0; px <= plotW; px++) {
        const xv = (px / plotW) * xMax;
        const ramp = (0.14 + 0.86 * Math.pow(xv / xMax, 1.05)) * snrFactor;
        const y = mapY(ramp);
        if (px === 0) ctx.moveTo(padLeft + px, y);
        else ctx.lineTo(padLeft + px, y);
    }
    ctx.stroke();
    ctx.beginPath();
    for (let px = 0; px <= plotW; px++) {
        const xv = (px / plotW) * xMax;
        const ramp = (0.14 + 0.86 * Math.pow(xv / xMax, 1.05)) * snrFactor;
        const y = mapY(-ramp);
        if (px === 0) ctx.moveTo(padLeft + px, y);
        else ctx.lineTo(padLeft + px, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = '#3ddc97';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let px = 0; px <= plotW; px++) {
        const xv = (px / plotW) * xMax;
        const normX = xv / xMax;
        const ramp = (0.14 + 0.86 * Math.pow(normX, 1.05)) * snrFactor;
        const noise = noiseLevel * (Math.sin(xv * 43 + nowSec * 11) + Math.cos(xv * 79 - nowSec * 16)) * 0.5;
        let sig;
        if (state.mode === 'AM') {
            sig = ramp * (0.55 + 0.45 * Math.sin(2 * Math.PI * 1.6 * normX - nowSec * 1.6)) * Math.sin(2 * Math.PI * 12 * normX - nowSec * 5.2);
        } else if (state.mode === 'FM') {
            const fmP = 2 * Math.PI * 9 * normX + 4.8 * Math.sin(2 * Math.PI * 1.4 * normX - nowSec * 1.5) - nowSec * 4.8;
            sig = ramp * Math.sin(fmP);
        } else {
            const freq = state.mode === 'Q65' ? 7.8 : state.mode === 'CW' ? 5.2 : 6.4;
            sig = ramp * Math.sin(2 * Math.PI * freq * normX - nowSec * 4.8);
        }
        const val = Math.max(-1.15, Math.min(1.15, sig + noise));
        const y = mapY(val);
        if (px === 0) ctx.moveTo(padLeft + px, y);
        else ctx.lineTo(padLeft + px, y);
    }
    ctx.stroke();

    ctx.restore();

    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#3ddc97';
    ctx.fillText('W1', padLeft, 14);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`SNR ${state.snr.toFixed(1)} dB`, padLeft + plotW, 14);

    ctx.restore();
}

/**
 * Polar Radiation Pattern (0°..360°) for parabolic EME antenna at 1296.1 MHz
 */
function renderPolarPattern(canvas, state) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { w, h, dpr } = syncHiDpiCanvas(canvas);

    ctx.save();
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#05070a';
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2 + 4;
    const maxR = Math.min(w, h) * 0.39;

    // Concentric dB rings (0, -10, -20, -30 dB)
    const dbLevels = [
        { db: 0, label: '0 dB' },
        { db: -10, label: '-10' },
        { db: -20, label: '-20' },
        { db: -30, label: '-30' },
    ];
    ctx.font = '8.5px "JetBrains Mono", monospace';
    dbLevels.forEach((lvl) => {
        const r = maxR * ((lvl.db + 35) / 35);
        ctx.strokeStyle = lvl.db === 0 ? '#334155' : '#162030';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.textAlign = 'left';
        ctx.fillText(lvl.label, cx + 4, cy - r + 10);
    });

    // Radial 30° spokes
    for (let deg = 0; deg < 360; deg += 30) {
        const rad = ((deg - 90) * Math.PI) / 180;
        ctx.strokeStyle = deg % 90 === 0 ? '#243042' : '#111826';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(rad) * maxR, cy + Math.sin(rad) * maxR);
        ctx.stroke();

        const lx = cx + Math.cos(rad) * (maxR + 15);
        const ly = cy + Math.sin(rad) * (maxR + 15);
        ctx.fillStyle = deg === 0 ? '#3ddc97' : '#8b95a7';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${deg}°`, lx, ly);
    }
    ctx.textBaseline = 'alphabetic';

    // Parabolic circular aperture radiation pattern: |2 J1(u) / u| approximated cleanly via sinc-like lobe envelope
    const D = Math.max(0.8, Number(state.diameter));
    const lambda = state.wavelength || 0.2313;
    const kAperture = (Math.PI * D) / lambda;

    ctx.beginPath();
    const steps = 360;
    for (let i = 0; i <= steps; i++) {
        const deg = i;
        const thetaRad = (deg * Math.PI) / 180;
        const u = Math.abs(kAperture * Math.sin(thetaRad));

        let mag;
        if (deg === 0 || deg === 360) {
            mag = 1.0;
        } else {
            // Smooth aperture main lobe + side lobes (~-17.6 dB) + small back lobe (~-27 dB at 180°)
            const sinc = u < 0.001 ? 1 : Math.abs(Math.sin(u) / u);
            const frontMask = Math.max(0, Math.cos(thetaRad * 0.5));
            const sideFloor = 0.025 + 0.14 * Math.pow(frontMask, 2.2) * Math.abs(Math.sin(u * 0.92)) / (1 + u * 0.14);
            const backLobe = 0.048 * Math.exp(-Math.pow((deg - 180) / 14, 2));
            mag = Math.min(1.0, Math.max(sinc * Math.pow(frontMask, 0.8), sideFloor) + backLobe);
        }

        const relDb = Math.max(-35, 20 * Math.log10(Math.max(0.015, mag)));
        const r = maxR * ((relDb + 35) / 35);
        const plotRad = ((deg - 90) * Math.PI) / 180;
        const px = cx + Math.cos(plotRad) * r;
        const py = cy + Math.sin(plotRad) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(61, 220, 151, 0.18)';
    ctx.fill();
    ctx.strokeStyle = '#3ddc97';
    ctx.lineWidth = 2.0;
    ctx.stroke();

    // Boresight axis arrow label
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = '#3ddc97';
    ctx.textAlign = 'left';
    ctx.fillText(`Gain: ${state.gain.toFixed(1)} dBi`, 10, 16);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`HPBW: ${state.hpbw.toFixed(1)}°`, 10, 30);
    ctx.textAlign = 'right';
    ctx.fillText(`D = ${D.toFixed(1)} м`, w - 10, 16);

    ctx.restore();
}

/**
 * VNA — Vector Network Analyzer S11 (Return Loss, dB) centered at 1296.1 MHz
 */
function renderVnaS11(canvas, state) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { w, h, dpr } = syncHiDpiCanvas(canvas);

    ctx.save();
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#05070a';
    ctx.fillRect(0, 0, w, h);

    const padLeft = 50;
    const padRight = 16;
    const padTop = 24;
    const padBottom = 32;
    const plotW = w - padLeft - padRight;
    const plotH = h - padTop - padBottom;

    const fMin = 1280;
    const fMax = 1312;
    const f0 = 1296.1;
    const yMin = -36;
    const yMax = 0;

    const mapX = (f) => padLeft + ((f - fMin) / (fMax - fMin)) * plotW;
    const mapY = (db) => padTop + ((yMax - db) / (yMax - yMin)) * plotH;

    ctx.fillStyle = '#080c13';
    ctx.fillRect(padLeft, padTop, plotW, plotH);

    // Y grid (0, -10, -20, -30 dB)
    ctx.font = '9px "JetBrains Mono", monospace';
    [0, -10, -20, -30].forEach((db) => {
        const py = mapY(db);
        ctx.strokeStyle = db === -10 ? 'rgba(201, 162, 39, 0.35)' : '#121b2a';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padLeft, py);
        ctx.lineTo(padLeft + plotW, py);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'right';
        ctx.fillText(`${db}`, padLeft - 6, py + 3);
    });

    // X grid (frequency MHz)
    [1280, 1288, 1296.1, 1304, 1312].forEach((f) => {
        const px = mapX(f);
        ctx.strokeStyle = f === f0 ? 'rgba(61, 220, 151, 0.25)' : '#121b2a';
        ctx.beginPath();
        ctx.moveTo(px, padTop);
        ctx.lineTo(px, padTop + plotH);
        ctx.stroke();

        ctx.fillStyle = f === f0 ? '#3ddc97' : '#94a3b8';
        ctx.textAlign = f === fMin ? 'left' : f === fMax ? 'right' : 'center';
        ctx.fillText(f === f0 ? '1296.1' : String(f), px, padTop + plotH + 14);
    });

    ctx.strokeStyle = '#243042';
    ctx.strokeRect(padLeft, padTop, plotW, plotH);

    // Resonance notch curve anchored to exact S11 at f0
    const dipDb = Math.max(-35, Math.min(-2, state.returnLossDb));
    const baseDb = -2.2;
    const bwMhz = 6.2;

    ctx.save();
    ctx.beginPath();
    ctx.rect(padLeft, padTop, plotW, plotH);
    ctx.clip();

    ctx.strokeStyle = state.vswrStatus === 'ok' ? '#3ddc97' : state.vswrStatus === 'warn' ? '#c9a227' : '#ef4444';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    for (let px = 0; px <= plotW; px++) {
        const f = fMin + (px / plotW) * (fMax - fMin);
        const detune = (f - f0) / bwMhz;
        const lorentz = 1 / (1 + detune * detune);
        const db = baseDb + (dipDb - baseDb) * lorentz;
        const py = mapY(db);
        if (px === 0) ctx.moveTo(padLeft + px, py);
        else ctx.lineTo(padLeft + px, py);
    }
    ctx.stroke();

    // Marker M1 at 1296.1 MHz
    const mx = mapX(f0);
    const my = mapY(dipDb);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(mx, my, 3.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    ctx.font = '600 9px "JetBrains Mono", monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.textAlign = 'center';
    ctx.fillText('Frequency (MHz)', padLeft + plotW / 2, h - 4);

    ctx.save();
    ctx.translate(12, padTop + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('S11 (dB)', 0, 0);
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('VNA // S11 Return Loss', padLeft, 14);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(`M1: ${state.returnLossDb.toFixed(1)} dB`, padLeft + plotW, 14);

    ctx.restore();
}

/**
 * Spectrum Analyzer (dBm vs MHz) around 1296.1 MHz
 */
function renderSpectrumAnalyzer(canvas, state, nowSec) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { w, h, dpr } = syncHiDpiCanvas(canvas);

    ctx.save();
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#05070a';
    ctx.fillRect(0, 0, w, h);

    const padLeft = 50;
    const padRight = 16;
    const padTop = 24;
    const padBottom = 32;
    const plotW = w - padLeft - padRight;
    const plotH = h - padTop - padBottom;

    const fMin = 1295.9;
    const fMax = 1296.3;
    const f0 = 1296.1;
    const yMin = -170;
    const yMax = -90;

    const mapX = (f) => padLeft + ((f - fMin) / (fMax - fMin)) * plotW;
    const mapY = (dbm) => padTop + ((yMax - dbm) / (yMax - yMin)) * plotH;

    ctx.fillStyle = '#080c13';
    ctx.fillRect(padLeft, padTop, plotW, plotH);

    ctx.font = '9px "JetBrains Mono", monospace';
    [-100, -120, -140, -160].forEach((dbm) => {
        const py = mapY(dbm);
        ctx.strokeStyle = '#121b2a';
        ctx.beginPath();
        ctx.moveTo(padLeft, py);
        ctx.lineTo(padLeft + plotW, py);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'right';
        ctx.fillText(`${dbm}`, padLeft - 6, py + 3);
    });

    [1295.9, 1296.0, 1296.1, 1296.2, 1296.3].forEach((f) => {
        const px = mapX(f);
        ctx.strokeStyle = f === f0 ? 'rgba(249, 115, 22, 0.25)' : '#121b2a';
        ctx.beginPath();
        ctx.moveTo(px, padTop);
        ctx.lineTo(px, padTop + plotH);
        ctx.stroke();

        ctx.fillStyle = f === f0 ? '#f97316' : '#94a3b8';
        ctx.textAlign = f === fMin ? 'left' : f === fMax ? 'right' : 'center';
        ctx.fillText(f.toFixed(1), px, padTop + plotH + 14);
    });

    ctx.strokeStyle = '#243042';
    ctx.strokeRect(padLeft, padTop, plotW, plotH);

    const noiseFloorDbm = -156;
    const peakHeight = Math.max(12, Math.min(54, 34 + state.snr * 0.9));
    const peakDbm = Math.max(-145, Math.min(-96, noiseFloorDbm + peakHeight));

    ctx.save();
    ctx.beginPath();
    ctx.rect(padLeft, padTop, plotW, plotH);
    ctx.clip();

    ctx.beginPath();
    for (let px = 0; px <= plotW; px++) {
        const f = fMin + (px / plotW) * (fMax - fMin);
        const df = f - f0; // MHz offset
        const jitter = (
            Math.sin(px * 0.65 + nowSec * 12.0) * 1.4 +
            Math.cos(px * 1.37 - nowSec * 17.5) * 1.1 +
            Math.sin(px * 2.9 + nowSec * 9.0) * 0.7
        );

        let sig = 0;
        if (state.mode === 'CW') {
            sig = peakHeight * Math.exp(-Math.pow(df / 0.008, 2));
        } else if (state.mode === 'AM') {
            const carrier = peakHeight * Math.exp(-Math.pow(df / 0.011, 2));
            const sbL = peakHeight * 0.62 * Math.exp(-Math.pow((df + 0.045) / 0.013, 2));
            const sbR = peakHeight * 0.62 * Math.exp(-Math.pow((df - 0.045) / 0.013, 2));
            sig = Math.max(carrier, sbL, sbR);
        } else if (state.mode === 'FM') {
            // Broadened Bessel sideband envelope for FM
            const main = peakHeight * 0.88 * Math.exp(-Math.pow(df / 0.048, 2));
            const ripple = 0.25 * Math.cos(df * 180) * Math.exp(-Math.pow(df / 0.068, 2));
            sig = Math.max(0, main * (1 + ripple));
        } else if (state.mode === 'Q65') {
            sig = peakHeight * (
                Math.exp(-Math.pow((df + 0.012) / 0.012, 2)) * 0.92 +
                Math.exp(-Math.pow((df - 0.016) / 0.012, 2)) * 0.72
            );
        } else {
            // JT65 multi-tone narrowband cluster
            sig = peakHeight * (
                Math.exp(-Math.pow((df + 0.022) / 0.007, 2)) * 0.95 +
                Math.exp(-Math.pow((df - 0.006) / 0.009, 2)) * 0.78 +
                Math.exp(-Math.pow((df - 0.024) / 0.008, 2)) * 0.52
            );
        }

        const dbm = Math.max(yMin + 1, Math.min(yMax - 2, noiseFloorDbm + sig + jitter));
        const py = mapY(dbm);
        if (px === 0) ctx.moveTo(padLeft + px, py);
        else ctx.lineTo(padLeft + px, py);
    }

    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.lineTo(padLeft + plotW, padTop + plotH);
    ctx.lineTo(padLeft, padTop + plotH);
    ctx.closePath();
    ctx.fillStyle = 'rgba(249, 115, 22, 0.14)';
    ctx.fill();

    ctx.restore();

    ctx.font = '600 9px "JetBrains Mono", monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.textAlign = 'center';
    ctx.fillText('Frequency (MHz)', padLeft + plotW / 2, h - 4);

    ctx.save();
    ctx.translate(12, padTop + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Power (dBm)', 0, 0);
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#f97316';
    ctx.fillText('SPECTRUM // PSD', padLeft, 14);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(`Peak: ${peakDbm.toFixed(1)} dBm`, padLeft + plotW, 14);

    ctx.restore();
}

/**
 * Animated Electric Field Vector Tip Trajectory (Linear / Circular / Elliptical)
 */
function renderPolarizationVector(canvas, state, nowSec) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { w, h, dpr } = syncHiDpiCanvas(canvas);

    ctx.save();
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#05070a';
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;
    const rMax = Math.min(w, h) * 0.36;

    // Axes Ey / Ez
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - rMax - 12, cy);
    ctx.lineTo(cx + rMax + 12, cy);
    ctx.moveTo(cx, cy - rMax - 12);
    ctx.lineTo(cx, cy + rMax + 12);
    ctx.stroke();

    ctx.font = '9px "JetBrains Mono", monospace';
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'left';
    ctx.fillText('Ey', cx + 5, cy - rMax - 4);
    ctx.fillText('Ez', cx + rMax + 4, cy + 12);

    const omega = 2.6;
    const phase = nowSec * omega;

    // Draw full locus path of E vector tip
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    const steps = 80;
    for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        let x;
        let y;
        if (state.polarization === 'linear') {
            x = Math.cos(a) * rMax * 0.85;
            y = -Math.cos(a) * rMax * 0.85;
        } else if (state.polarization === 'elliptical') {
            x = Math.cos(a) * rMax;
            y = -Math.sin(a) * rMax * 0.48;
        } else {
            x = Math.cos(a) * rMax * 0.88;
            y = -Math.sin(a) * rMax * 0.88;
        }
        if (i === 0) ctx.moveTo(cx + x, cy + y);
        else ctx.lineTo(cx + x, cy + y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Active rotating vector E
    let tipX;
    let tipY;
    if (state.polarization === 'linear') {
        const s = Math.sin(phase);
        tipX = cx + s * rMax * 0.85;
        tipY = cy - s * rMax * 0.85;
    } else if (state.polarization === 'elliptical') {
        tipX = cx + Math.cos(phase) * rMax;
        tipY = cy - Math.sin(phase) * rMax * 0.48;
    } else {
        tipX = cx + Math.cos(phase) * rMax * 0.88;
        tipY = cy - Math.sin(phase) * rMax * 0.88;
    }

    ctx.strokeStyle = '#3ddc97';
    ctx.fillStyle = '#3ddc97';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    // Arrow head at tip
    const ang = Math.atan2(tipY - cy, tipX - cx);
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(tipX - 8 * Math.cos(ang - 0.4), tipY - 8 * Math.sin(ang - 0.4));
    ctx.lineTo(tipX - 8 * Math.cos(ang + 0.4), tipY - 8 * Math.sin(ang + 0.4));
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    const polTag = state.polarization === 'circular' ? 'RHCP/LHCP' : state.polarization === 'elliptical' ? 'ELLIPTICAL' : 'LINEAR 45°';
    ctx.fillText(polTag, 8, 15);
    ctx.textAlign = 'right';
    ctx.fillStyle = state.polarization === 'circular' ? '#3ddc97' : '#c9a227';
    ctx.fillText(`-${state.polLossDb.toFixed(1)} dB`, w - 8, 15);

    ctx.restore();
}

function initDsp(root) {
    const digitalCanvas = root.querySelector('[data-dsp-digital]');
    const w0Canvas = root.querySelector('[data-dsp-w0]');
    const w1Canvas = root.querySelector('[data-dsp-w1]');
    const polarCanvas = root.querySelector('[data-dsp-polar]');
    const vnaCanvas = root.querySelector('[data-dsp-vna]');
    const spectrumCanvas = root.querySelector('[data-dsp-spectrum]');
    const polCanvas = root.querySelector('[data-dsp-polarization]');

    const state = {
        diameter: 3.2,
        power: 100,
        pathLoss: 252,
        mode: 'JT65',
        vswr: 1.15,
        z0: 50,
        polarization: 'circular',
        wavelength: 0.2313,
        gain: 30.1,
        hpbw: 5.1,
        returnLossDb: -23.1,
        vswrStatus: 'ok',
        polLossDb: 0.3,
        eirp: 50.1,
        snr: -26.7,
        threshold: -24,
        margin: -2.7,
    };

    if (window.__lunarnodeDspState) {
        Object.assign(state, window.__lunarnodeDspState);
    }

    window.addEventListener('lunarnode:dsp-update', (ev) => {
        if (ev && ev.detail) {
            Object.assign(state, ev.detail);
        }
    });

    function animate(now) {
        const nowSec = now / 1000;
        if (digitalCanvas) renderDigitalSignal(digitalCanvas, state, nowSec);
        if (w0Canvas) renderChannelW0(w0Canvas, state, nowSec);
        if (w1Canvas) renderChannelW1(w1Canvas, state, nowSec);
        if (polarCanvas) renderPolarPattern(polarCanvas, state);
        if (vnaCanvas) renderVnaS11(vnaCanvas, state);
        if (spectrumCanvas) renderSpectrumAnalyzer(spectrumCanvas, state, nowSec);
        if (polCanvas) renderPolarizationVector(polCanvas, state, nowSec);
        requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
}

function bootDsp() {
    const root = document.querySelector('[data-dsp-root]');
    if (root && !root.dataset.dspBooted) {
        root.dataset.dspBooted = '1';
        initDsp(root);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootDsp);
} else {
    bootDsp();
}
