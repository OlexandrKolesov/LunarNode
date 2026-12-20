import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import * as Astronomy from 'astronomy-engine';

const KYIV = { lat: 50.4501, lon: 30.5234 };
const WASHINGTON = { lat: 38.9072, lon: -77.0369 };

function hoursOffsetDate(hours) {
    return new Date(Date.now() + hours * 3600 * 1000);
}

function moonTelemetry(date) {
    const observer = new Astronomy.Observer(KYIV.lat, KYIV.lon, 180);
    const equ = Astronomy.Equator('Moon', date, observer, true, true);
    const hor = Astronomy.Horizon(date, observer, equ.ra, equ.dec, 'normal');
    const vec = Astronomy.GeoVector('Moon', date, true);
    const distanceKm = Math.sqrt(vec.x * vec.x + vec.y * vec.y + vec.z * vec.z) * Astronomy.KM_PER_AU;
    const delaySec = (2 * distanceKm * 1000) / 299792458;
    const altitude = hor.altitude;
    const azimuth = hor.azimuth;

    let riseInSec = null;
    let setInSec = null;
    try {
        const rise = Astronomy.SearchRiseSet('Moon', observer, 1, date, 2);
        const set = Astronomy.SearchRiseSet('Moon', observer, -1, date, 2);
        if (rise) riseInSec = Math.max(0, (rise.date.getTime() - date.getTime()) / 1000);
        if (set) setInSec = Math.max(0, (set.date.getTime() - date.getTime()) / 1000);
    } catch (_) {
        // astronomy search may fail near edge cases
    }

    const radialVelocityApprox = Math.sin((altitude * Math.PI) / 180) * 0.12;
    const dopplerHz = radialVelocityApprox * (1296.1e6 / 299792458);
    const snr = altitude > 0 ? Math.max(-5, 12 + altitude / 8 - distanceKm / 50000) : -99;

    return {
        altitude,
        azimuth,
        distanceKm,
        delaySec,
        dopplerHz,
        snr,
        riseInSec,
        setInSec,
        available: altitude > 0,
    };
}

function formatDuration(sec) {
    if (sec == null || !Number.isFinite(sec)) return '--:--:--';
    const s = Math.floor(sec);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    return [h, m, r].map((v) => String(v).padStart(2, '0')).join(':');
}

function latLonToSphereVector(latDeg, lonDeg, radius) {
    const phi = THREE.MathUtils.degToRad(lonDeg + 180);
    const theta = THREE.MathUtils.degToRad(90 - latDeg);
    return new THREE.Vector3(
        -radius * Math.cos(phi) * Math.sin(theta),
        radius * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta)
    );
}

function createTextLabelSprite(title, subtitle, accentHex = '#3ddc97', scaleX = 4.4, scaleY = 1.15) {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 84;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = 'rgba(5, 8, 14, 0.84)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
    ctx.lineWidth = 2;
    ctx.fillRect(6, 10, 308, 62);
    ctx.strokeRect(6, 10, 308, 62);

    ctx.fillStyle = accentHex;
    ctx.fillRect(6, 10, 6, 62);

    ctx.font = '700 23px "Montserrat", "Helvetica Neue", Arial, sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(title, 22, 38);

    ctx.font = '600 15px "JetBrains Mono", monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(subtitle, 22, 60);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthTest: false,
        depthWrite: false,
    });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(scaleX, scaleY, 1);
    sprite.renderOrder = 10;
    return sprite;
}

function createCityPin(colorHex) {
    const group = new THREE.Group();
    const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 16, 16),
        new THREE.MeshBasicMaterial({ color: colorHex })
    );
    group.add(dot);

    const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.18, 0.27, 32),
        new THREE.MeshBasicMaterial({
            color: colorHex,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.85,
        })
    );
    group.add(ring);
    group.userData = { dot, ring };
    return group;
}

function createBodyTagSprite(text, colorHex = '#e2e8f0', scaleX = 5.4, scaleY = 1.2) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 56;
    const ctx = canvas.getContext('2d');
    ctx.font = '600 28px "Montserrat", "Helvetica Neue", Helvetica, Arial, sans-serif';
    ctx.fillStyle = colorHex;
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 10, 29);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    const mat = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthTest: false,
        depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(scaleX, scaleY, 1);
    sprite.renderOrder = 10;
    return sprite;
}

function createStarField(count = 2800) {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        const r = 420 + Math.random() * 480;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.cos(phi);
        positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({ color: 0xc2d1ff, size: 1.0, sizeAttenuation: true });
    return new THREE.Points(geometry, material);
}

/**
 * Clean NASA Eyes-style Lunar Orbit path around Earth (inclined 5.14 deg)
 */
function createLunarOrbitLine(orbitRadius, inclinationRad) {
    const segments = 320;
    const pts = [];
    for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        pts.push(
            new THREE.Vector3(
                orbitRadius * Math.cos(theta),
                orbitRadius * Math.sin(inclinationRad) * Math.sin(theta),
                orbitRadius * Math.sin(theta)
            )
        );
    }
    const geom = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
        color: 0xe2e8f0,
        transparent: true,
        opacity: 0.55,
    });
    return new THREE.Line(geom, mat);
}

/**
 * Check if a line segment A->B intersects a sphere of radius R centered at the origin
 */
function segmentIntersectsEarth(a, b, radius) {
    const ab = new THREE.Vector3().subVectors(b, a);
    const lenSq = ab.lengthSq();
    if (lenSq < 1e-6) return false;
    const t = Math.max(0, Math.min(1, -a.dot(ab) / lenSq));
    const closest = a.clone().addScaledVector(ab, t);
    return closest.lengthSq() < radius * radius;
}

/**
 * Compact engineering-scale VHF/UHF 3D radio wave packet along EME trajectory
 */
function createRadioWave3D() {
    const group = new THREE.Group();
    const samples = 72;
    const packetLen = 3.4;

    const ePositions = new Float32Array(samples * 3);
    const bPositions = new Float32Array(samples * 3);

    const eGeom = new THREE.BufferGeometry();
    eGeom.setAttribute('position', new THREE.BufferAttribute(ePositions, 3));
    const eMat = new THREE.LineBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.92 });
    group.add(new THREE.Line(eGeom, eMat));

    const bGeom = new THREE.BufferGeometry();
    bGeom.setAttribute('position', new THREE.BufferAttribute(bPositions, 3));
    const bMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
    group.add(new THREE.Line(bGeom, bMat));

    const rings = [];
    for (let i = 0; i < 4; i++) {
        const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.08 + i * 0.055, 0.105 + i * 0.055, 32),
            new THREE.MeshBasicMaterial({
                color: 0x3ddc97,
                transparent: true,
                opacity: 0.65 - i * 0.12,
                side: THREE.DoubleSide,
                depthWrite: false,
            })
        );
        group.add(ring);
        rings.push(ring);
    }

    group.visible = false;
    group.userData = { samples, packetLen, eGeom, bGeom, eMat, bMat, rings };
    return group;
}

function updateRadioWave3D(waveGroup, startPos, endPos, legProgress, nowSec, isDownlink) {
    const { samples, packetLen, eGeom, bGeom, eMat, bMat, rings } = waveGroup.userData;
    const dir = new THREE.Vector3().subVectors(endPos, startPos);
    const dist = dir.length();
    if (dist < 0.01) return;
    dir.normalize();

    const center = new THREE.Vector3().lerpVectors(startPos, endPos, legProgress);
    waveGroup.position.copy(center);
    waveGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);

    const eArr = eGeom.attributes.position.array;
    const bArr = bGeom.attributes.position.array;
    const amp = 0.16;
    const phase = nowSec * 28;

    const distFromStart = legProgress * dist;
    const distToEnd = (1 - legProgress) * dist;

    for (let i = 0; i < samples; i++) {
        const u = i / (samples - 1) - 0.5;
        const z = u * packetLen;
        let clipMask = 1;
        if (z < -distFromStart || z > distToEnd) clipMask = 0;
        const gaussian = Math.exp(-Math.pow(u * 3.1, 2)) * clipMask;
        const osc = Math.sin(u * Math.PI * 10 - phase) * amp * gaussian;

        eArr[i * 3] = 0;
        eArr[i * 3 + 1] = osc;
        eArr[i * 3 + 2] = z;

        bArr[i * 3] = osc * 0.85;
        bArr[i * 3 + 1] = 0;
        bArr[i * 3 + 2] = z;
    }
    eGeom.attributes.position.needsUpdate = true;
    bGeom.attributes.position.needsUpdate = true;

    eMat.color.setHex(isDownlink ? 0x38bdf8 : 0xf97316);
    bMat.color.setHex(isDownlink ? 0x3ddc97 : 0x60a5fa);

    rings.forEach((ring, idx) => {
        const cyc = (nowSec * 3.4 + idx * 0.25) % 1;
        const rz = (cyc - 0.45) * (packetLen * 0.65);
        ring.visible = rz >= -distFromStart && rz <= distToEnd;
        ring.position.set(0, 0, rz);
        ring.scale.setScalar(0.75 + cyc * 0.85);
        ring.material.color.setHex(isDownlink ? 0x38bdf8 : 0x3ddc97);
        ring.material.opacity = (1 - cyc) * 0.72;
    });
}

function drawArrow(ctx, x1, y1, x2, y2, headLen = 6) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 1e-3) return;
    const angle = Math.atan2(dy, dx);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const h = Math.min(headLen, len * 0.65);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - h * Math.cos(angle - Math.PI / 6), y2 - h * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x2 - h * Math.cos(angle + Math.PI / 6), y2 - h * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
}

function syncHiDpiCanvas(canvas, hostWidth, hostHeight) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(240, Math.floor(hostWidth));
    const h = Math.max(160, Math.floor(hostHeight));
    const targetW = Math.floor(w * dpr);
    const targetH = Math.floor(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
    }
    return { w, h, dpr };
}

/**
 * 2D NASA DSN Now Parabolic Antenna Schematic with animated RF waves
 */
function renderAntenna2D(ctx, w, h, dpr, nowSec, state) {
    ctx.save();
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#06090f';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(30, 38, 51, 0.45)';
    ctx.lineWidth = 1;
    const step = 32;
    for (let x = step; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
    }
    for (let y = step; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
    }

    const t = state.telemetry;
    const available = Boolean((t && t.available) || state.forceMoon);
    const groundY = h - 34;
    const baseX = Math.min(w * 0.32, 185);
    const pivotX = baseX;
    const pivotY = groundY - 78;

    ctx.strokeStyle = '#263244';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(16, groundY);
    ctx.lineTo(w - 16, groundY);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(139, 149, 167, 0.25)';
    ctx.lineWidth = 1;
    for (let gx = 24; gx < w - 20; gx += 14) {
        ctx.beginPath();
        ctx.moveTo(gx, groundY);
        ctx.lineTo(gx - 6, groundY + 7);
        ctx.stroke();
    }

    const arcR = 94;
    ctx.save();
    ctx.strokeStyle = 'rgba(139, 149, 167, 0.22)';
    ctx.setLineDash([3, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, arcR, -Math.PI / 2, 0);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#64748b';
    ctx.font = '10px "JetBrains Mono", monospace';
    [0, 30, 60, 90].forEach((deg) => {
        const rad = (-deg * Math.PI) / 180;
        const tx1 = pivotX + Math.cos(rad) * (arcR - 4);
        const ty1 = pivotY + Math.sin(rad) * (arcR - 4);
        const tx2 = pivotX + Math.cos(rad) * (arcR + 4);
        const ty2 = pivotY + Math.sin(rad) * (arcR + 4);
        ctx.beginPath();
        ctx.moveTo(tx1, ty1);
        ctx.lineTo(tx2, ty2);
        ctx.stroke();
        const lx = pivotX + Math.cos(rad) * (arcR + 14);
        const ly = pivotY + Math.sin(rad) * (arcR + 14);
        ctx.fillText(`${deg}°`, lx - 6, ly + 3);
    });
    ctx.restore();

    ctx.strokeStyle = '#94a3b8';
    ctx.fillStyle = '#0d131d';
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.rect(baseX - 34, groundY - 26, 68, 26);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.rect(baseX - 26, groundY - 42, 52, 16);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(baseX - 22, groundY - 42);
    ctx.lineTo(pivotX, pivotY);
    ctx.lineTo(baseX + 22, groundY - 42);
    ctx.moveTo(baseX - 13, groundY - 42);
    ctx.lineTo(baseX + 11, groundY - 60);
    ctx.moveTo(baseX + 13, groundY - 42);
    ctx.lineTo(baseX - 11, groundY - 60);
    ctx.stroke();

    const rawEl = t ? t.altitude : 0;
    const targetEl = available ? Math.max(12, Math.min(82, state.forceMoon && rawEl <= 0 ? 32 : rawEl)) : 8;
    state.displayEl = state.displayEl == null ? targetEl : state.displayEl + (targetEl - state.displayEl) * 0.12;
    const elRad = (state.displayEl * Math.PI) / 180;

    const delay = state.activePingDelay || Math.max(2.1, Math.min(2.65, (t && t.delaySec) || 2.48));

    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(-elRad);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 26, Math.PI * 0.65, Math.PI * 1.35);
    ctx.stroke();
    for (let a = 0.72; a <= 1.28; a += 0.14) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a * Math.PI) * 26, Math.sin(a * Math.PI) * 26);
        ctx.stroke();
    }

    const dishOffset = 14;
    const dishHalfH = 58;
    const dishDepth = 26;

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.2;
    [-44, -22, 0, 22, 44].forEach((yy) => {
        const norm = yy / dishHalfH;
        const px = dishOffset + dishDepth * norm * norm;
        ctx.beginPath();
        ctx.moveTo(4, yy * 0.38);
        ctx.lineTo(px, yy);
        ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(4, -dishHalfH * 0.38);
    ctx.quadraticCurveTo(-4, 0, 4, dishHalfH * 0.38);
    ctx.stroke();

    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = -32; i <= 32; i++) {
        const norm = i / 32;
        const yy = norm * dishHalfH;
        const xx = dishOffset + dishDepth * norm * norm;
        if (i === -32) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
    }
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(dishOffset, -5);
    ctx.lineTo(dishOffset + 15, -8);
    ctx.lineTo(dishOffset + 15, 8);
    ctx.lineTo(dishOffset, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const focusX = dishOffset + 48;
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(dishOffset + dishDepth * 0.72, -dishHalfH * 0.85);
    ctx.lineTo(focusX, -5);
    ctx.moveTo(dishOffset + dishDepth * 0.72, dishHalfH * 0.85);
    ctx.lineTo(focusX, 5);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(focusX + 3, 0, 8, Math.PI * 0.68, Math.PI * 1.32);
    ctx.stroke();

    if (available) {
        ctx.strokeStyle = 'rgba(61, 220, 151, 0.25)';
        ctx.setLineDash([2, 3]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(dishOffset + 15, -4);
        ctx.lineTo(focusX - 4, -5);
        ctx.lineTo(dishOffset + dishDepth * 0.88, -dishHalfH * 0.92);
        ctx.moveTo(dishOffset + 15, 4);
        ctx.lineTo(focusX - 4, 5);
        ctx.lineTo(dishOffset + dishDepth * 0.88, dishHalfH * 0.92);
        ctx.stroke();
        ctx.setLineDash([]);

        const half = delay / 2;
        const isTx = state.pulsing && state.pulseT <= half;
        const isRx = state.pulsing && state.pulseT > half;

        const beamStart = focusX + 14;
        const maxBeamLen = Math.min(w * 0.72, 360);

        ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(beamStart, 0);
        ctx.lineTo(beamStart + maxBeamLen, 0);
        ctx.stroke();
        ctx.setLineDash([]);

        const waveColor = isTx ? '249, 115, 22' : isRx ? '56, 189, 248' : '61, 220, 151';
        const direction = isRx ? -1 : 1;
        const speed = state.pulsing ? 5.2 : 2.4;

        ctx.strokeStyle = `rgba(${waveColor}, ${state.pulsing ? 0.95 : 0.55})`;
        ctx.lineWidth = state.pulsing ? 2.0 : 1.3;
        ctx.beginPath();
        const carrierLen = Math.min(maxBeamLen - 20, 250);
        for (let i = 0; i <= carrierLen; i += 3) {
            const env = Math.sin((i / carrierLen) * Math.PI);
            const amp = (state.pulsing ? 14 : 7) * env;
            const yy = Math.sin(i * 0.14 - direction * nowSec * speed * 4.2) * amp;
            if (i === 0) ctx.moveTo(beamStart + i, yy);
            else ctx.lineTo(beamStart + i, yy);
        }
        ctx.stroke();

        const arcCount = 6;
        const spacing = 38;
        for (let i = 0; i < arcCount; i++) {
            const rawPhase = ((nowSec * speed * 32 * direction + i * spacing) % (arcCount * spacing) + arcCount * spacing) % (arcCount * spacing);
            const dist = 16 + rawPhase;
            if (dist > maxBeamLen) continue;
            const fade = Math.max(0.08, 1 - dist / maxBeamLen);
            const spread = 0.34;
            ctx.strokeStyle = `rgba(${waveColor}, ${(fade * (state.pulsing ? 0.95 : 0.65)).toFixed(3)})`;
            ctx.lineWidth = state.pulsing ? 2.2 : 1.6;
            ctx.beginPath();
            ctx.arc(beamStart - 10, 0, dist, -spread, spread);
            ctx.stroke();
        }
    }

    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillStyle = '#8b95a7';
    ctx.fillText('DSS-KYIV // 2D CASSEGRAIN SCHEMATIC (1296.1 MHz)', 14, 20);

    let modeLabel = 'STANDBY // STOWED';
    let modeColor = '#c9a227';
    if (available) {
        if (state.pulsing && state.pulseT <= delay / 2) {
            modeLabel = 'TX UPLINK: KYIV -> MOON';
            modeColor = '#f97316';
        } else if (state.pulsing) {
            modeLabel = 'RX DOWNLINK: MOON -> WASHINGTON';
            modeColor = '#38bdf8';
        } else {
            modeLabel = 'TRACKING // CARRIER READY';
            modeColor = '#3ddc97';
        }
    }
    ctx.fillStyle = modeColor;
    ctx.fillText(modeLabel, 14, 36);

    const azStr = t ? `${t.azimuth.toFixed(1)}°` : '--';
    const elStr = t ? `${(state.forceMoon && t.altitude <= 0 ? 32.0 : t.altitude).toFixed(1)}°` : '--';
    ctx.fillStyle = '#cbd5e1';
    ctx.textAlign = 'right';
    ctx.fillText(`AZ ${azStr}  |  EL ${elStr}  |  λ = 0.231 m`, w - 14, h - 12);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.fillText('HORIZON 0°', 16, h - 12);

    ctx.restore();
}

/**
 * Tab 1: Плоскополяризована ЕМ-хвиля (Clean, clutter-free canvas)
 * - Short top legend ONLY: E (orange), B (blue)
 * - Numeric axis ticks ONLY: +1.0, 0, -1.0 on Y; 0, 0.23, 0.46, 0.69 м on X
 * - Single clean λ = 0.231 м indicator, no duplicate axis/vector/banner text
 */
function renderEmWavePlot(ctx, w, h, dpr, nowSec, state) {
    ctx.save();
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#05070a';
    ctx.fillRect(0, 0, w, h);

    // Minimal top legend bar: ONLY E (orange) and B (blue)
    ctx.fillStyle = '#0b0f17';
    ctx.fillRect(0, 0, w, 26);
    ctx.strokeStyle = '#1e2633';
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.lineTo(w, 26);
    ctx.stroke();

    ctx.font = '600 10.5px "JetBrains Mono", monospace';
    ctx.fillStyle = '#f97316';
    ctx.fillRect(14, 9, 8, 8);
    ctx.fillText('E', 27, 17);

    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(56, 9, 8, 8);
    ctx.fillText('B', 69, 17);

    const targetGain = state.pulsing ? 1.0 : 0.66;
    state.emGain = state.emGain == null ? targetGain : state.emGain + (targetGain - state.emGain) * 0.15;

    const ox = 62;
    const oy = Math.round(h * 0.55);
    const axisLenX = w - ox - 24;
    const scaleY = Math.min(76, h * 0.29);

    const zx = -0.56;
    const zy = 0.4;
    const scaleB = scaleY * 0.76;

    // Y-axis numeric ticks ONLY: +1.0, 0, -1.0
    const yTicks = [
        { val: 1.0, label: '+1.0' },
        { val: 0.0, label: '0' },
        { val: -1.0, label: '-1.0' },
    ];
    ctx.font = '10px "JetBrains Mono", monospace';
    yTicks.forEach((tk) => {
        const py = oy - tk.val * scaleY;
        ctx.strokeStyle = tk.val === 0 ? '#1e293b' : '#101722';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ox, py);
        ctx.lineTo(ox + axisLenX - 8, py);
        ctx.stroke();

        ctx.strokeStyle = '#64748b';
        ctx.beginPath();
        ctx.moveTo(ox - 4, py);
        ctx.lineTo(ox, py);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'right';
        ctx.fillText(tk.label, ox - 8, py + 3.5);
    });
    ctx.textAlign = 'left';

    // X-axis distance ticks ONLY: 0, 0.23, 0.46, 0.69 м
    const waveSpan = axisLenX - 18;
    const lambdaPx = waveSpan / 3.12;
    const xTicks = [
        { mul: 0, label: '0' },
        { mul: 1, label: '0.23' },
        { mul: 2, label: '0.46' },
        { mul: 3, label: '0.69 м' },
    ];
    xTicks.forEach((xt) => {
        const px = ox + xt.mul * lambdaPx;
        ctx.strokeStyle = '#111926';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, oy - scaleY);
        ctx.lineTo(px, oy + scaleY);
        ctx.stroke();

        ctx.strokeStyle = '#94a3b8';
        ctx.beginPath();
        ctx.moveTo(px, oy - 3.5);
        ctx.lineTo(px, oy + 3.5);
        ctx.stroke();

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '9.5px "JetBrains Mono", monospace';
        if (xt.mul === 0) {
            ctx.textAlign = 'left';
            ctx.fillText('0', px + 4, oy + 15);
        } else {
            ctx.textAlign = 'center';
            ctx.fillText(xt.label, px, oy + 16);
        }
    });
    ctx.textAlign = 'left';

    // Clean orthogonal axes without text clutter
    ctx.strokeStyle = '#64748b';
    ctx.fillStyle = '#64748b';
    ctx.lineWidth = 1.25;
    drawArrow(ctx, ox, oy + scaleY + 14, ox, oy - scaleY - 16, 5.5);
    drawArrow(
        ctx,
        ox - zx * (scaleB + 14),
        oy - zy * (scaleB + 14),
        ox + zx * (scaleB + 20),
        oy + zy * (scaleB + 20),
        5.5
    );
    drawArrow(ctx, ox - 8, oy, ox + axisLenX, oy, 6.5);

    const k = (Math.PI * 2) / lambdaPx;
    const omegaSpeed = state.pulsing ? 5.2 : 2.1;
    const phase = nowSec * omegaSpeed;
    const ampE = scaleY * state.emGain;
    const ampB = scaleB * state.emGain;

    // 1) Magnetic field B in transverse plane (blue)
    ctx.fillStyle = state.pulsing ? 'rgba(56, 189, 248, 0.22)' : 'rgba(56, 189, 248, 0.11)';
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    for (let dx = 0; dx <= waveSpan; dx += 2) {
        const val = Math.sin(k * dx - phase) * ampB;
        ctx.lineTo(ox + dx + zx * val, oy + zy * val);
    }
    ctx.lineTo(ox + waveSpan, oy);
    ctx.closePath();
    ctx.fill();

    const vecStep = Math.max(14, Math.round(lambdaPx / 10));
    ctx.strokeStyle = state.pulsing ? 'rgba(125, 211, 252, 0.95)' : 'rgba(56, 189, 248, 0.65)';
    ctx.fillStyle = '#38bdf8';
    ctx.lineWidth = 1.1;
    for (let dx = vecStep; dx <= waveSpan - 4; dx += vecStep) {
        const val = Math.sin(k * dx - phase) * ampB;
        if (Math.abs(val) < 4) continue;
        drawArrow(ctx, ox + dx, oy, ox + dx + zx * val, oy + zy * val, 4.2);
    }

    ctx.save();
    if (state.pulsing) {
        ctx.shadowColor = 'rgba(56, 189, 248, 0.65)';
        ctx.shadowBlur = 8;
    }
    ctx.strokeStyle = state.pulsing ? '#7dd3fc' : '#38bdf8';
    ctx.lineWidth = state.pulsing ? 2.4 : 1.9;
    ctx.beginPath();
    for (let dx = 0; dx <= waveSpan; dx += 2) {
        const val = Math.sin(k * dx - phase) * ampB;
        const px = ox + dx + zx * val;
        const py = oy + zy * val;
        if (dx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // 2) Electric field E in vertical plane (orange)
    ctx.fillStyle = state.pulsing ? 'rgba(249, 115, 22, 0.24)' : 'rgba(249, 115, 22, 0.12)';
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    for (let dx = 0; dx <= waveSpan; dx += 2) {
        const val = Math.sin(k * dx - phase) * ampE;
        ctx.lineTo(ox + dx, oy - val);
    }
    ctx.lineTo(ox + waveSpan, oy);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = state.pulsing ? 'rgba(251, 146, 60, 0.96)' : 'rgba(249, 115, 22, 0.72)';
    ctx.fillStyle = '#f97316';
    ctx.lineWidth = 1.15;
    for (let dx = vecStep; dx <= waveSpan - 4; dx += vecStep) {
        const val = Math.sin(k * dx - phase) * ampE;
        if (Math.abs(val) < 4) continue;
        drawArrow(ctx, ox + dx, oy, ox + dx, oy - val, 4.2);
    }

    ctx.save();
    if (state.pulsing) {
        ctx.shadowColor = 'rgba(249, 115, 22, 0.7)';
        ctx.shadowBlur = 9;
    }
    ctx.strokeStyle = state.pulsing ? '#fb923c' : '#f97316';
    ctx.lineWidth = state.pulsing ? 2.6 : 2.1;
    ctx.beginPath();
    for (let dx = 0; dx <= waveSpan; dx += 2) {
        const val = Math.sin(k * dx - phase) * ampE;
        const px = ox + dx;
        const py = oy - val;
        if (dx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // Single neat λ = 0.231 м marker spanning 1 wavelength (0.23 .. 0.46 м)
    const xL1 = ox + lambdaPx;
    const xL2 = ox + 2 * lambdaPx;
    const bracketY = Math.max(40, oy - scaleY - 12);

    ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
    ctx.setLineDash([2, 3]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(xL1, oy - scaleY);
    ctx.lineTo(xL1, bracketY - 3);
    ctx.moveTo(xL2, oy - scaleY);
    ctx.lineTo(xL2, bracketY - 3);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = '#cbd5e1';
    ctx.fillStyle = '#cbd5e1';
    drawArrow(ctx, (xL1 + xL2) / 2, bracketY, xL1, bracketY, 4.5);
    drawArrow(ctx, (xL1 + xL2) / 2, bracketY, xL2, bracketY, 4.5);

    const lambdaLabel = 'λ = 0.231 м';
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    const lw = ctx.measureText(lambdaLabel).width + 8;
    const midX = (xL1 + xL2) / 2;
    ctx.fillStyle = '#05070a';
    ctx.fillRect(midX - lw / 2, bracketY - 7, lw, 13);
    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'center';
    ctx.fillText(lambdaLabel, midX, bracketY + 3);
    ctx.textAlign = 'left';

    ctx.restore();
}

function liveEtherNoise(tSec, nowSec, channelSeed = 0) {
    return (
        0.048 * Math.sin(tSec * 49.0 + nowSec * 9.2 + channelSeed) +
        0.036 * Math.cos(tSec * 117.0 - nowSec * 13.5 + channelSeed * 1.7) +
        0.028 * Math.sin(tSec * 203.0 + nowSec * 18.1 - channelSeed * 0.8) +
        0.018 * Math.cos(tSec * 289.0 - nowSec * 22.4)
    );
}

/**
 * High-contrast RF burst waveform packet centered at centerSec
 */
function burstPacket(tSec, centerSec, sigma = 0.055) {
    const dt = tSec - centerSec;
    const env = Math.exp(-(dt * dt) / (2 * sigma * sigma));
    if (env < 0.002) return 0;
    const freq = 18 + 6 * (dt / sigma);
    return env * Math.sin(2 * Math.PI * freq * dt);
}

/**
 * Tab 2: Осцилограма сигналу (TX / RX)
 * - Standby: continuous live background ether noise on all 3 tracks (TX, RX, Shifted Correlation)
 * - On НАДІСЛАТИ СИГНАЛ:
 *   1) Sharp orange TX burst right at t = 0.0 s (center 0.07 s) on top TX track
 *   2) Smooth vertical time cursor sweeping from 0.0 to ~2.5 s
 *   3) When cursor reaches calculated round-trip delay (~2.47-2.52 s), sharp blue RX echo burst appears on middle RX track,
 *      and both TX & shifted RX superimpose on bottom Shifted Correlation track
 */
function renderOscillogramPlot(ctx, w, h, dpr, nowSec, state) {
    ctx.save();
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#05070a';
    ctx.fillRect(0, 0, w, h);

    const rawDelay = (state.telemetry && state.telemetry.delaySec) || 2.48;
    const echoDelay = state.pulsing
        ? state.activePingDelay
        : state.lastPingDelay || Math.max(2.15, Math.min(2.56, rawDelay));

    const tTx = 0.07; // TX fires right at t ≈ 0.0 s start
    const tRx = echoDelay; // RX arrives at ~2.47 - 2.52 s
    const deltaT = tRx - tTx;
    const tMax = 2.72; // comfortably frames 0.0 .. 2.5 s and full width of the ~2.5 s RX burst

    // Keep captured echo displayed for 7 seconds after completion while live noise continues moving
    const holdElapsed = !state.pulsing && state.lastEchoAt != null ? nowSec - state.lastEchoAt : Infinity;
    const holdActive = holdElapsed < 7.0;
    const hasSignal = state.pulsing || holdActive;
    const holdFade = holdActive ? (holdElapsed < 4.5 ? 1.0 : Math.max(0.15, 1 - (holdElapsed - 4.5) / 2.5)) : 1.0;

    // Cursor sweeps smoothly from 0.0 s across tMax during active ping
    const liveCursorT = state.pulsing ? state.pulseT : tMax;

    const padLeft = 62;
    const padRight = 14;
    const padTop = 10;
    const padBottom = 34;
    const gap = 8;
    const plotW = w - padLeft - padRight;
    const panelH = (h - padTop - padBottom - gap * 2) / 3;

    ctx.save();
    ctx.translate(13, padTop + (3 * panelH + 2 * gap) / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('Amplitude', 0, 0);
    ctx.restore();

    const panels = [
        {
            title: 'TX',
            ticks: ['+1.0', '0.0', '-1.0'],
            color: '#f97316',
        },
        {
            title: `RX (Δt = ${echoDelay.toFixed(2)} s)`,
            ticks: ['+0.5', '0.0', '-0.5'],
            color: '#38bdf8',
        },
        {
            title: 'Shifted Correlation',
            ticks: ['+1.0', '0.0', '-1.0'],
            color: '#3ddc97',
        },
    ];

    panels.forEach((p, idx) => {
        const py = padTop + idx * (panelH + gap);
        const midY = py + panelH / 2;

        ctx.fillStyle = '#080c13';
        ctx.fillRect(padLeft, py, plotW, panelH);

        for (let tTick = 0; tTick <= 2.51; tTick += 0.25) {
            const gx = padLeft + (tTick / tMax) * plotW;
            const isMajor = Math.abs(tTick % 0.5) < 0.01;
            ctx.strokeStyle = isMajor ? '#192334' : '#101723';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(gx, py);
            ctx.lineTo(gx, py + panelH);
            ctx.stroke();
        }
        [-0.75, 0, 0.75].forEach((frac) => {
            const gy = midY - frac * (panelH * 0.46);
            ctx.strokeStyle = frac === 0 ? '#1e293b' : '#111826';
            ctx.beginPath();
            ctx.moveTo(padLeft, gy);
            ctx.lineTo(padLeft + plotW, gy);
            ctx.stroke();
        });

        ctx.strokeStyle = '#243042';
        ctx.lineWidth = 1;
        ctx.strokeRect(padLeft, py, plotW, panelH);

        ctx.font = '9px "JetBrains Mono", monospace';
        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'right';
        ctx.fillText(p.ticks[0], padLeft - 6, py + 10);
        ctx.fillText(p.ticks[1], padLeft - 6, midY + 3);
        ctx.fillText(p.ticks[2], padLeft - 6, py + panelH - 3);
        ctx.textAlign = 'left';

        ctx.save();
        ctx.beginPath();
        ctx.rect(padLeft, py, plotW, panelH);
        ctx.clip();

        const amp = panelH * 0.42;

        if (idx === 0) {
            // Track 1: TX — gentle live background noise + sharp orange burst at t ≈ 0.0 s
            ctx.strokeStyle = '#f97316';
            ctx.lineWidth = 1.65;
            ctx.beginPath();
            for (let px = 0; px <= plotW; px++) {
                const tSec = (px / plotW) * tMax;
                let val = 0.45 * liveEtherNoise(tSec, nowSec, 0.4);
                if (hasSignal && tSec <= liveCursorT) {
                    val += 0.96 * burstPacket(tSec, tTx) * holdFade;
                }
                val = Math.max(-0.98, Math.min(0.98, val));
                const yy = midY - val * amp;
                if (px === 0) ctx.moveTo(padLeft + px, yy);
                else ctx.lineTo(padLeft + px, yy);
            }
            ctx.stroke();
        } else if (idx === 1) {
            // Track 2: RX — live ether background noise + sharp blue reflected echo when cursor hits ~2.47-2.5 s
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 1.55;
            ctx.beginPath();
            for (let px = 0; px <= plotW; px++) {
                const tSec = (px / plotW) * tMax;
                let val = 0.95 * liveEtherNoise(tSec, nowSec, 2.1);
                if (hasSignal && tSec <= liveCursorT) {
                    val += 0.9 * burstPacket(tSec, tRx) * holdFade;
                }
                val = Math.max(-0.98, Math.min(0.98, val));
                const yy = midY - val * amp;
                if (px === 0) ctx.moveTo(padLeft + px, yy);
                else ctx.lineTo(padLeft + px, yy);
            }
            ctx.stroke();

            if (hasSignal && liveCursorT >= tRx - 0.08) {
                const xRx = padLeft + (tRx / tMax) * plotW;
                ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
                ctx.setLineDash([3, 3]);
                ctx.beginPath();
                ctx.moveTo(xRx, py);
                ctx.lineTo(xRx, py + panelH);
                ctx.stroke();
                ctx.setLineDash([]);
            }
        } else {
            // Track 3: Shifted Correlation — live noise in standby; TX + shifted RX superimposed when echo arrives!
            const echoReached = hasSignal && (!state.pulsing || liveCursorT >= tRx - 0.12);

            if (hasSignal) {
                ctx.strokeStyle = '#f97316';
                ctx.lineWidth = 1.55;
                ctx.beginPath();
                for (let px = 0; px <= plotW; px++) {
                    const tSec = (px / plotW) * tMax;
                    let val = 0.35 * liveEtherNoise(tSec, nowSec, 0.9);
                    if (tSec <= liveCursorT) {
                        val += 0.92 * burstPacket(tSec, tTx) * holdFade;
                    }
                    const yy = midY - Math.max(-0.98, Math.min(0.98, val)) * amp;
                    if (px === 0) ctx.moveTo(padLeft + px, yy);
                    else ctx.lineTo(padLeft + px, yy);
                }
                ctx.stroke();
            }

            ctx.strokeStyle = echoReached ? '#38bdf8' : 'rgba(61, 220, 151, 0.7)';
            ctx.lineWidth = echoReached ? 1.45 : 1.25;
            ctx.beginPath();
            for (let px = 0; px <= plotW; px++) {
                const tSec = (px / plotW) * tMax;
                let val = 0.75 * liveEtherNoise(tSec, nowSec, 3.7);
                if (echoReached) {
                    const shiftedTime = tSec + deltaT;
                    if (!state.pulsing || shiftedTime <= liveCursorT) {
                        val += 0.9 * burstPacket(shiftedTime, tRx) * holdFade;
                    }
                }
                const yy = midY - Math.max(-0.98, Math.min(0.98, val)) * amp;
                if (px === 0) ctx.moveTo(padLeft + px, yy);
                else ctx.lineTo(padLeft + px, yy);
            }
            ctx.stroke();
        }

        // Smooth sweeping vertical time cursor (0.0 -> ~2.5 s)
        if (state.pulsing && liveCursorT <= tMax) {
            const cx = padLeft + (liveCursorT / tMax) * plotW;
            ctx.strokeStyle = '#3ddc97';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(cx, py);
            ctx.lineTo(cx, py + panelH);
            ctx.stroke();
        }

        ctx.restore();

        ctx.font = '600 9.5px "JetBrains Mono", monospace';
        const tw = ctx.measureText(p.title).width + 12;
        const bx = padLeft + plotW - tw - 6;
        ctx.fillStyle = 'rgba(5, 7, 10, 0.82)';
        ctx.fillRect(bx, py + 4, tw, 15);
        ctx.fillStyle = p.color;
        ctx.fillText(p.title, bx + 6, py + 15);
    });

    // Bottom X-axis numeric ticks: 0.0, 0.5, 1.0, 1.5, 2.0, 2.5 s + "Time (sec)"
    const bottomY = padTop + 3 * panelH + 2 * gap;
    ctx.font = '9.5px "JetBrains Mono", monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    [0.0, 0.5, 1.0, 1.5, 2.0, 2.5].forEach((tTick) => {
        const gx = padLeft + (tTick / tMax) * plotW;
        ctx.strokeStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(gx, bottomY);
        ctx.lineTo(gx, bottomY + 4);
        ctx.stroke();
        const label = tTick === 2.5 ? '2.5 s' : tTick.toFixed(1);
        ctx.fillText(label, gx, bottomY + 15);
    });

    ctx.font = '600 10.5px "JetBrains Mono", monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('Time (sec)', padLeft + plotW / 2, h - 4);
    ctx.textAlign = 'left';

    ctx.restore();
}

function formatUtcDateTime(date) {
    return date.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
}

function createPlanetLabelSprite(label, colorHex = '#e2e8f0') {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 56;
    const ctx = canvas.getContext('2d');
    ctx.font = '600 22px "Montserrat", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = colorHex;
    ctx.fillText(label, 128, 28);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        opacity: 0.92,
        depthTest: false,
        depthWrite: false,
    });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(16, 3.5, 1);
    sprite.renderOrder = 10;
    return sprite;
}

function createBandedPlanetTexture(baseColors, noiseSeed = 1) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    baseColors.forEach((col, i) => {
        grad.addColorStop(i / Math.max(1, baseColors.length - 1), col);
    });
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);

    // Subtle atmospheric/surface latitude variation
    for (let y = 0; y < 128; y += 2) {
        const wave = Math.sin(y * 0.24 + noiseSeed) * 0.5 + Math.cos(y * 0.58 - noiseSeed * 1.3) * 0.5;
        ctx.fillStyle = wave > 0 ? `rgba(255,255,255,${(wave * 0.06).toFixed(3)})` : `rgba(0,0,0,${(-wave * 0.08).toFixed(3)})`;
        ctx.fillRect(0, y, 256, 2);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createSaturnRingTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');
    const stops = [
        { p: 0.00, c: 'rgba(180, 160, 125, 0.0)' },
        { p: 0.12, c: 'rgba(190, 168, 130, 0.45)' },
        { p: 0.34, c: 'rgba(225, 208, 170, 0.85)' },
        { p: 0.56, c: 'rgba(205, 185, 145, 0.72)' },
        { p: 0.63, c: 'rgba(30, 26, 20, 0.12)' }, // Cassini division
        { p: 0.70, c: 'rgba(210, 194, 160, 0.62)' },
        { p: 0.90, c: 'rgba(170, 155, 125, 0.25)' },
        { p: 1.00, c: 'rgba(170, 155, 125, 0.0)' },
    ];
    const grad = ctx.createLinearGradient(0, 0, 256, 0);
    stops.forEach((s) => grad.addColorStop(s.p, s.c));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 16);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

/**
 * Radial compressed mapping preserving true ecliptic longitude & orbital inclination
 */
function helioAuToScene(eclVec) {
    const rAu = Math.hypot(eclVec.x, eclVec.y, eclVec.z);
    if (rAu < 1e-6) return new THREE.Vector3(0, 0, 0);
    const rScene = 14 + 34 * Math.pow(rAu, 0.56);
    const s = rScene / rAu;
    return new THREE.Vector3(eclVec.x * s, eclVec.z * s, -eclVec.y * s);
}

const SOLAR_BODIES_CONFIG = [
    {
        key: 'mercury',
        body: Astronomy.Body.Mercury,
        label: 'MERCURY',
        type: 'Земна група',
        orbitColor: '#94a3b8',
        radius: 0.8,
        rotHours: 1407.6,
        tiltDeg: 0.03,
        palette: ['#7d7873', '#9d9791', '#6e6964', '#928b84'],
    },
    {
        key: 'venus',
        body: Astronomy.Body.Venus,
        label: 'VENUS',
        type: 'Земна група',
        orbitColor: '#d6b888',
        radius: 1.2,
        rotHours: -5832.5,
        tiltDeg: 177.4,
        palette: ['#bfa06e', '#e1c698', '#c8a773', '#b3905d'],
    },
    {
        key: 'earth',
        body: Astronomy.Body.Earth,
        label: 'EARTH',
        type: 'Земна група',
        orbitColor: '#38bdf8',
        radius: 1.35,
        rotHours: 23.934,
        tiltDeg: 23.44,
        textureUrl: '/images/earth-texture.jpg',
    },
    {
        key: 'mars',
        body: Astronomy.Body.Mars,
        label: 'MARS',
        type: 'Земна група',
        orbitColor: '#f97316',
        radius: 1.0,
        rotHours: 24.623,
        tiltDeg: 25.19,
        palette: ['#9a4b2c', '#cc6b42', '#b35634', '#863d22'],
    },
    {
        key: 'jupiter',
        body: Astronomy.Body.Jupiter,
        label: 'JUPITER',
        type: 'Газовий гігант',
        orbitColor: '#c29b70',
        radius: 3.1,
        rotHours: 9.925,
        tiltDeg: 3.13,
        palette: ['#b89b79', '#d8c5aa', '#a97755', '#d0b494', '#8c725a', '#c9b296'],
    },
    {
        key: 'saturn',
        body: Astronomy.Body.Saturn,
        label: 'SATURN',
        type: 'Газовий гігант',
        orbitColor: '#d4be8d',
        radius: 2.6,
        rotHours: 10.656,
        tiltDeg: 26.73,
        hasRings: true,
        palette: ['#b8a376', '#e0cfa4', '#c5af82', '#d7c598', '#a9946b'],
    },
    {
        key: 'uranus',
        body: Astronomy.Body.Uranus,
        label: 'URANUS',
        type: 'Крижаний гігант',
        orbitColor: '#67c3d6',
        radius: 1.9,
        rotHours: -17.24,
        tiltDeg: 97.77,
        palette: ['#72bcc8', '#9be0e8', '#6cb4c2', '#8cd4dc'],
    },
    {
        key: 'neptune',
        body: Astronomy.Body.Neptune,
        label: 'NEPTUNE',
        type: 'Крижаний гігант',
        orbitColor: '#4f78d6',
        radius: 1.85,
        rotHours: 16.11,
        tiltDeg: 28.32,
        palette: ['#2e53a8', '#4a76d4', '#264491', '#3b64bf'],
    },
];

function initLiveScene(root) {
    const canvasHost = root.querySelector('[data-sky-canvas]');
    const viewportEl = root.querySelector('[data-scene-viewport]') || canvasHost;
    const antennaHost = root.querySelector('[data-antenna-canvas]');
    if (!canvasHost || !antennaHost) return;

    const EARTH_OMEGA_REAL = (2 * Math.PI) / 86164; // 1 sidereal rotation = 23h 56m 4s (real-time)
    const MOON_OMEGA_REAL = (2 * Math.PI) / (27.32166 * 86400); // 1 sidereal orbit = 27.32 days (real-time)
    const LON_MID_RAD = THREE.MathUtils.degToRad(23.255); // midpoint longitude between Kyiv (+30.52°) and Washington (-77.03°)
    const EQJ_TO_ECL = Astronomy.Rotation_EQJ_ECL();

    const state = {
        sceneMode: 'earth-moon', // 'earth-moon' | 'solar-system'
        simTimeMs: Date.now(),
        timeRate: 1, // 1x | 3600 (1h/s) | 86400 (1d/s) | 2592000 (30d/s)
        timeDir: 1, // +1 forward | -1 reverse
        scrubOffsetHours: 0,
        hours: 0,
        forceMoon: false,
        pulsing: false,
        pulseT: 0,
        pulseStartMs: 0,
        activePingDelay: 2.48,
        lastPingDelay: 2.48,
        lastEchoAt: null,
        pingUnlockTimer: null,
        waveMode: 'em',
        emGain: 0.66,
        displayEl: null,
        elapsedRealSec: 0,
        orbitBaseAngle: 0.28,
        earthNaturalOffset: LON_MID_RAD,
        telemetry: null,
        cameraTween: null,
        focusedSolarBody: null,
        lastClockRenderSec: -1,
        lastTelemetrySyncMs: 0,
    };

    function getSimDate() {
        return new Date(state.simTimeMs + state.scrubOffsetHours * 3600 * 1000);
    }

    const clockEl = root.querySelector('[data-utc-clock]');
    const simClockEl = root.querySelector('[data-sim-clock]');
    const liveResetBtn = root.querySelector('[data-live-reset]');
    const liveLed = root.querySelector('[data-live-led]');
    const timeDirBtn = root.querySelector('[data-time-dir]');
    const dirFwdIcon = root.querySelector('[data-dir-fwd-icon]');
    const dirRevIcon = root.querySelector('[data-dir-rev-icon]');
    const rateBtns = root.querySelectorAll('[data-rate-btn]');
    const sceneModeBtns = root.querySelectorAll('[data-scene-mode]');
    const earthMoonOnlyEls = root.querySelectorAll('[data-earth-moon-only]');
    const fullscreenBtn = root.querySelector('[data-fullscreen-btn]');
    const fsEnterIcon = root.querySelector('[data-fs-enter-icon]');
    const fsExitIcon = root.querySelector('[data-fs-exit-icon]');
    const planetCardEl = root.querySelector('[data-planet-card]');
    const planetNameEl = root.querySelector('[data-planet-name]');
    const planetTypeEl = root.querySelector('[data-planet-type]');
    const planetSunDistEl = root.querySelector('[data-planet-sun-dist]');
    const planetEarthDistEl = root.querySelector('[data-planet-earth-dist]');
    const planetCloseBtn = root.querySelector('[data-planet-close]');
    const solarResetCamBtn = root.querySelector('[data-solar-reset-cam]');

    const statusLed = root.querySelector('[data-status-led]');
    const statusText = root.querySelector('[data-status-text]');
    const telemetryEls = {
        az: root.querySelector('[data-az]'),
        el: root.querySelector('[data-el]'),
        dist: root.querySelector('[data-dist]'),
        delay: root.querySelector('[data-delay]'),
        doppler: root.querySelector('[data-doppler]'),
        snr: root.querySelector('[data-snr]'),
        timer: root.querySelector('[data-timer]'),
    };
    const slider = root.querySelector('[data-time-slider]');
    const forceToggle = root.querySelector('[data-force-moon]');
    const pingBtn = root.querySelector('[data-ping]');
    const scope = root.querySelector('[data-scope]');
    const scopeCtx = scope ? scope.getContext('2d') : null;
    const waveModeBtns = root.querySelectorAll('[data-wave-mode]');

    // 2D NASA DSN Now Antenna Canvas
    antennaHost.innerHTML = '';
    const antCanvas = document.createElement('canvas');
    antCanvas.className = 'block h-full w-full';
    antennaHost.appendChild(antCanvas);
    const antCtx = antCanvas.getContext('2d');

    function updateWaveModeButtons() {
        waveModeBtns.forEach((btn) => {
            const active = btn.getAttribute('data-wave-mode') === state.waveMode;
            btn.classList.toggle('bg-[var(--color-dsn-accent)]', active);
            btn.classList.toggle('text-black', active);
            btn.classList.toggle('text-[var(--color-dsn-muted)]', !active);
            btn.classList.toggle('hover:text-white', !active);
        });
    }
    waveModeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const mode = btn.getAttribute('data-wave-mode');
            if (mode === 'em' || mode === 'ligo') {
                state.waveMode = mode;
                updateWaveModeButtons();
            }
        });
    });
    updateWaveModeButtons();

    // 3D Viewport Scene (shared WebGLRenderer hosting EARTH–MOON & SOLAR SYSTEM roots)
    const skyRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    skyRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    skyRenderer.setSize(Math.max(1, canvasHost.clientWidth), Math.max(1, canvasHost.clientHeight));
    skyRenderer.setClearColor(0x02040a);
    canvasHost.appendChild(skyRenderer.domElement);

    const skyScene = new THREE.Scene();
    const skyCamera = new THREE.PerspectiveCamera(42, Math.max(1, canvasHost.clientWidth) / Math.max(canvasHost.clientHeight, 1), 0.1, 4500);
    skyCamera.position.set(22, 34, 96);

    const skyControls = new OrbitControls(skyCamera, skyRenderer.domElement);
    skyControls.enableDamping = true;
    skyControls.target.set(22, 1, 6);
    skyControls.minDistance = 5;
    skyControls.maxDistance = 240;
    skyControls.addEventListener('start', () => {
        state.cameraTween = null;
    });

    const starField = createStarField();
    starField.scale.setScalar(2.4);
    skyScene.add(starField);

    // Two clean isolated scene graphs
    const earthMoonRoot = new THREE.Group();
    skyScene.add(earthMoonRoot);

    const solarSystemRoot = new THREE.Group();
    solarSystemRoot.visible = false;
    skyScene.add(solarSystemRoot);

    // Earth–Moon Lighting
    earthMoonRoot.add(new THREE.AmbientLight(0xa8bddb, 1.25));
    const emSun = new THREE.DirectionalLight(0xfff6e5, 1.9);
    emSun.position.set(80, 50, 75);
    earthMoonRoot.add(emSun);

    const textureLoader = new THREE.TextureLoader();

    // Earth axial tilt container + rotating Earth globe at (0, 0, 0)
    const earthRadius = 2.0;
    const earthTiltGroup = new THREE.Group();
    earthTiltGroup.position.set(0, 0, 0);
    earthTiltGroup.rotation.x = THREE.MathUtils.degToRad(14);
    earthMoonRoot.add(earthTiltGroup);

    const earth = new THREE.Group();
    earthTiltGroup.add(earth);

    const earthTex = textureLoader.load('/images/earth-texture.jpg');
    earthTex.colorSpace = THREE.SRGBColorSpace;
    const earthMesh = new THREE.Mesh(
        new THREE.SphereGeometry(earthRadius, 64, 48),
        new THREE.MeshStandardMaterial({
            map: earthTex,
            roughness: 0.68,
            metalness: 0.08,
        })
    );
    earth.add(earthMesh);

    const earthTag = createBodyTagSprite('EARTH', '#e2e8f0', 7.2, 1.55);
    earthTag.position.set(0, -4.1, 0);
    earthTiltGroup.add(earthTag);

    // Kyiv & Washington pins attached to rotating Earth globe
    const kyivLocal = latLonToSphereVector(KYIV.lat, KYIV.lon, earthRadius * 1.015);
    const kyivNormal = kyivLocal.clone().normalize();
    const kyivPin = createCityPin(0xf97316);
    kyivPin.scale.setScalar(0.58);
    kyivPin.position.copy(kyivLocal);
    kyivPin.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), kyivNormal);
    earth.add(kyivPin);

    const kyivLabel = createTextLabelSprite('Kyiv', '50.45°N, 30.52°E · TX', '#f97316', 3.4, 0.88);
    kyivLabel.position.copy(kyivLocal).addScaledVector(kyivNormal, 1.1);
    earth.add(kyivLabel);

    const washLocal = latLonToSphereVector(WASHINGTON.lat, WASHINGTON.lon, earthRadius * 1.015);
    const washNormal = washLocal.clone().normalize();
    const washPin = createCityPin(0x38bdf8);
    washPin.scale.setScalar(0.58);
    washPin.position.copy(washLocal);
    washPin.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), washNormal);
    earth.add(washPin);

    const washLabel = createTextLabelSprite('Washington', '38.90°N, 77.03°W · RX', '#38bdf8', 3.6, 0.88);
    washLabel.position.copy(washLocal).addScaledVector(washNormal, 1.15);
    earth.add(washLabel);

    // Realistic wide Lunar Orbit (60.0 = 30 x earthRadius)
    const orbitRadius = 60.0;
    const orbitInclination = THREE.MathUtils.degToRad(5.14);
    const lunarOrbitLine = createLunarOrbitLine(orbitRadius, orbitInclination);
    earthMoonRoot.add(lunarOrbitLine);

    // Distant 3D Moon moving in real-time (1 orbit = 27.32 days)
    const moonRadius = 0.56;
    const moonGroup = new THREE.Group();
    earthMoonRoot.add(moonGroup);

    const moonTex = textureLoader.load('/images/moon-texture.jpg');
    moonTex.colorSpace = THREE.SRGBColorSpace;
    const moon = new THREE.Mesh(
        new THREE.SphereGeometry(moonRadius, 48, 48),
        new THREE.MeshStandardMaterial({
            map: moonTex,
            color: 0xe5dfd3,
            roughness: 0.86,
            metalness: 0.04,
        })
    );
    moonGroup.add(moon);

    const moonLabel = createBodyTagSprite('Moon', '#f8fafc', 6.4, 1.4);
    moonLabel.position.set(0, 2.5, 0);
    moonGroup.add(moonLabel);

    function currentOrbitAngle() {
        const simSecFromNow = (getSimDate().getTime() - initWallMs) / 1000;
        return state.orbitBaseAngle + simSecFromNow * MOON_OMEGA_REAL;
    }

    const initWallMs = state.simTimeMs;

    function updateOrbitalBodies() {
        const orbitAngle = currentOrbitAngle();
        moonGroup.position.set(
            orbitRadius * Math.cos(orbitAngle),
            orbitRadius * Math.sin(orbitInclination) * Math.sin(orbitAngle),
            orbitRadius * Math.sin(orbitAngle)
        );
        moon.rotation.y = -orbitAngle + Math.PI;

        if (state.forceMoon) {
            earthTiltGroup.rotation.x = THREE.MathUtils.degToRad(14);
            earth.rotation.y = LON_MID_RAD - orbitAngle;
        } else {
            const simSecFromNow = (getSimDate().getTime() - initWallMs) / 1000;
            earthTiltGroup.rotation.x = THREE.MathUtils.degToRad(14);
            earth.rotation.y = state.earthNaturalOffset - orbitAngle + simSecFromNow * EARTH_OMEGA_REAL;
        }
    }
    updateOrbitalBodies();

    const reflectionRing = new THREE.Mesh(
        new THREE.RingGeometry(0.15, 0.24, 32),
        new THREE.MeshBasicMaterial({
            color: 0x3ddc97,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
            depthWrite: false,
        })
    );
    reflectionRing.visible = false;
    earthMoonRoot.add(reflectionRing);

    const uplinkGuideGeom = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const uplinkGuideMat = new THREE.LineDashedMaterial({
        color: 0xf97316,
        dashSize: 0.75,
        gapSize: 0.55,
        transparent: true,
        opacity: 0.35,
    });
    const uplinkGuide = new THREE.Line(uplinkGuideGeom, uplinkGuideMat);
    earthMoonRoot.add(uplinkGuide);

    const downlinkGuideGeom = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const downlinkGuideMat = new THREE.LineDashedMaterial({
        color: 0x38bdf8,
        dashSize: 0.75,
        gapSize: 0.55,
        transparent: true,
        opacity: 0.35,
    });
    const downlinkGuide = new THREE.Line(downlinkGuideGeom, downlinkGuideMat);
    earthMoonRoot.add(downlinkGuide);

    const radioWave3D = createRadioWave3D();
    earthMoonRoot.add(radioWave3D);

    // ============================================================
    // SOLAR SYSTEM SCENE (Real astronomy-engine ephemeris)
    // ============================================================
    solarSystemRoot.add(new THREE.AmbientLight(0x8ea4c8, 0.65));
    const solarPointLight = new THREE.PointLight(0xfff6e0, 2.8, 0, 0);
    solarPointLight.position.set(0, 0, 0);
    solarSystemRoot.add(solarPointLight);

    const sunCore = new THREE.Mesh(
        new THREE.SphereGeometry(6.2, 48, 36),
        new THREE.MeshBasicMaterial({ color: 0xffe49e })
    );
    solarSystemRoot.add(sunCore);

    const sunLabel = createPlanetLabelSprite('SUN', '#ffe49e');
    sunLabel.position.set(0, 9.2, 0);
    sunLabel.scale.set(18, 4, 1);
    solarSystemRoot.add(sunLabel);

    const solarBodies = new Map();
    const solarPickables = [];
    const baseOrbitEpochMs = Date.now();

    SOLAR_BODIES_CONFIG.forEach((cfg, idx) => {
        // Sample real elliptical inclined orbit using Astronomy.HelioVector across full orbital period
        const periodDays = Astronomy.PlanetOrbitalPeriod(cfg.body);
        const samples = 180;
        const orbitPts = [];
        for (let i = 0; i <= samples; i++) {
            const sampleDate = new Date(baseOrbitEpochMs + (i / samples) * periodDays * 86400 * 1000);
            const hv = Astronomy.HelioVector(cfg.body, sampleDate);
            const ecl = Astronomy.RotateVector(EQJ_TO_ECL, hv);
            orbitPts.push(helioAuToScene(ecl));
        }
        const orbitGeom = new THREE.BufferGeometry().setFromPoints(orbitPts);
        const orbitMat = new THREE.LineBasicMaterial({
            color: cfg.orbitColor,
            transparent: true,
            opacity: cfg.key === 'earth' || cfg.key === 'mars' ? 0.62 : 0.34,
        });
        const orbitLine = new THREE.Line(orbitGeom, orbitMat);
        solarSystemRoot.add(orbitLine);

        // Planet group + tilted axial spinner
        const group = new THREE.Group();
        solarSystemRoot.add(group);

        const tiltGroup = new THREE.Group();
        tiltGroup.rotation.z = THREE.MathUtils.degToRad(cfg.tiltDeg);
        group.add(tiltGroup);

        const planetMap = cfg.textureUrl
            ? (cfg.key === 'earth' ? earthTex : textureLoader.load(cfg.textureUrl))
            : createBandedPlanetTexture(cfg.palette, idx + 1.4);
        if (cfg.textureUrl && cfg.key !== 'earth') {
            planetMap.colorSpace = THREE.SRGBColorSpace;
        }

        const mesh = new THREE.Mesh(
            new THREE.SphereGeometry(cfg.radius, 36, 28),
            new THREE.MeshStandardMaterial({
                map: planetMap,
                roughness: cfg.key === 'earth' ? 0.66 : 0.82,
                metalness: 0.05,
            })
        );
        tiltGroup.add(mesh);

        // Saturn's iconic rings
        if (cfg.hasRings) {
            const ringGeom = new THREE.RingGeometry(cfg.radius * 1.25, cfg.radius * 2.15, 72);
            const posAttr = ringGeom.attributes.position;
            const uvAttr = ringGeom.attributes.uv;
            const innerR = cfg.radius * 1.25;
            const outerR = cfg.radius * 2.15;
            for (let i = 0; i < posAttr.count; i++) {
                const vx = posAttr.getX(i);
                const vy = posAttr.getY(i);
                const r = Math.hypot(vx, vy);
                uvAttr.setXY(i, (r - innerR) / (outerR - innerR), 0.5);
            }
            const ringMesh = new THREE.Mesh(
                ringGeom,
                new THREE.MeshBasicMaterial({
                    map: createSaturnRingTexture(),
                    side: THREE.DoubleSide,
                    transparent: true,
                    opacity: 0.9,
                    depthWrite: false,
                })
            );
            ringMesh.rotation.x = Math.PI / 2;
            tiltGroup.add(ringMesh);
        }

        // Invisible generous raycast hit-sphere for easy clicking
        const hitRadius = Math.max(cfg.radius * 2.3, 4.2);
        const hitSphere = new THREE.Mesh(
            new THREE.SphereGeometry(hitRadius, 12, 10),
            new THREE.MeshBasicMaterial({ visible: false })
        );
        hitSphere.userData.solarBodyKey = cfg.key;
        group.add(hitSphere);
        solarPickables.push(hitSphere);

        // Crisp Montserrat uppercase planet label
        const labelSprite = createPlanetLabelSprite(cfg.label, cfg.key === 'earth' ? '#7dd3fc' : cfg.key === 'mars' ? '#fdba74' : '#e2e8f0');
        labelSprite.position.set(0, cfg.radius + 3.2, 0);
        labelSprite.userData.solarBodyKey = cfg.key;
        group.add(labelSprite);
        solarPickables.push(labelSprite);

        solarBodies.set(cfg.key, {
            cfg,
            group,
            mesh,
            hitSphere,
            labelSprite,
            helioAu: new THREE.Vector3(),
            distSunAu: 0,
            distEarthAu: 0,
        });
    });

    // Moon orbiting Earth inside Solar System mode
    const solarEarthEntry = solarBodies.get('earth');
    const solarMoonOrbitR = 2.6;
    const solarMoonOrbitPts = [];
    for (let i = 0; i <= 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        solarMoonOrbitPts.push(new THREE.Vector3(Math.cos(a) * solarMoonOrbitR, 0, Math.sin(a) * solarMoonOrbitR));
    }
    const solarMoonOrbit = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(solarMoonOrbitPts),
        new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.45 })
    );
    solarEarthEntry.group.add(solarMoonOrbit);

    const solarMoonMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 20, 16),
        new THREE.MeshStandardMaterial({
            map: moonTex,
            color: 0xe5dfd3,
            roughness: 0.88,
        })
    );
    solarEarthEntry.group.add(solarMoonMesh);

    function updateSolarSystem(simDate) {
        const simMs = simDate.getTime();
        const earthHv = Astronomy.HelioVector(Astronomy.Body.Earth, simDate);
        const earthEcl = Astronomy.RotateVector(EQJ_TO_ECL, earthHv);
        const earthAuVec = new THREE.Vector3(earthEcl.x, earthEcl.y, earthEcl.z);

        solarBodies.forEach((entry) => {
            const { cfg, group, mesh } = entry;
            const hv = cfg.key === 'earth' ? earthHv : Astronomy.HelioVector(cfg.body, simDate);
            const ecl = cfg.key === 'earth' ? earthEcl : Astronomy.RotateVector(EQJ_TO_ECL, hv);
            const posScene = helioAuToScene(ecl);
            group.position.copy(posScene);

            entry.helioAu.set(ecl.x, ecl.y, ecl.z);
            entry.distSunAu = Math.hypot(ecl.x, ecl.y, ecl.z);
            entry.distEarthAu = cfg.key === 'earth' ? 0 : entry.helioAu.distanceTo(earthAuVec);

            // Real-time axial spin based on sidereal rotation period
            const periodMs = cfg.rotHours * 3600 * 1000;
            mesh.rotation.y = (simMs / periodMs) * Math.PI * 2;
        });

        // Update Moon relative to Earth using real geocentric ecliptic vector
        const moonGeo = Astronomy.GeoVector(Astronomy.Body.Moon, simDate, true);
        const moonEcl = Astronomy.RotateVector(EQJ_TO_ECL, moonGeo);
        const mLen = Math.hypot(moonEcl.x, moonEcl.y, moonEcl.z) || 1;
        solarMoonMesh.position.set(
            (moonEcl.x / mLen) * solarMoonOrbitR,
            (moonEcl.z / mLen) * solarMoonOrbitR,
            -(moonEcl.y / mLen) * solarMoonOrbitR
        );
        solarMoonMesh.rotation.y = Math.atan2(-solarMoonMesh.position.z, solarMoonMesh.position.x);

        // Update focused planet info card if open
        if (state.focusedSolarBody && planetCardEl && !planetCardEl.classList.contains('hidden')) {
            const focused = solarBodies.get(state.focusedSolarBody);
            if (focused) {
                if (planetNameEl) planetNameEl.textContent = focused.cfg.label;
                if (planetTypeEl) planetTypeEl.textContent = focused.cfg.type;
                if (planetSunDistEl) {
                    const mlnKm = focused.distSunAu * Astronomy.KM_PER_AU / 1e6;
                    planetSunDistEl.textContent = `${focused.distSunAu.toFixed(3)} AU (${mlnKm.toFixed(1)} млн км)`;
                }
                if (planetEarthDistEl) {
                    if (focused.cfg.key === 'earth') {
                        planetEarthDistEl.textContent = '0.000 AU (точка відліку)';
                    } else {
                        const mlnKmE = focused.distEarthAu * Astronomy.KM_PER_AU / 1e6;
                        planetEarthDistEl.textContent = `${focused.distEarthAu.toFixed(3)} AU (${mlnKmE.toFixed(1)} млн км)`;
                    }
                }
            }
        }
    }

    // Track initial Solar System coordinates immediately
    updateSolarSystem(getSimDate());

    function focusSolarBody(key) {
        const entry = solarBodies.get(key);
        if (!entry) return;
        state.focusedSolarBody = key;
        updateSolarSystem(getSimDate());
        if (planetCardEl) planetCardEl.classList.remove('hidden');

        const targetPos = entry.group.position.clone();
        const camOffsetDist = Math.max(entry.cfg.radius * 5.8, entry.cfg.hasRings ? 18 : 11);
        const dirFromSun = targetPos.clone().normalize();
        const side = new THREE.Vector3(-dirFromSun.z, 0.45, dirFromSun.x).normalize();
        const idealCamPos = targetPos.clone().addScaledVector(side, camOffsetDist);

        state.cameraTween = {
            t: 0,
            duration: 0.8,
            fromPos: skyCamera.position.clone(),
            toPos: idealCamPos,
            fromTarget: skyControls.target.clone(),
            toTarget: targetPos,
        };
    }

    function resetSolarOverview() {
        state.focusedSolarBody = null;
        if (planetCardEl) planetCardEl.classList.add('hidden');
        state.cameraTween = {
            t: 0,
            duration: 0.85,
            fromPos: skyCamera.position.clone(),
            toPos: new THREE.Vector3(0, 215, 430),
            fromTarget: skyControls.target.clone(),
            toTarget: new THREE.Vector3(0, 0, 0),
        };
    }

    // Raycaster click-to-focus on planets in SOLAR SYSTEM mode
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos = null;

    skyRenderer.domElement.addEventListener('pointerdown', (e) => {
        pointerDownPos = { x: e.clientX, y: e.clientY };
    });
    skyRenderer.domElement.addEventListener('pointerup', (e) => {
        if (state.sceneMode !== 'solar-system' || !pointerDownPos) return;
        const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        pointerDownPos = null;
        if (moveDist > 5) return; // ignore orbit drags

        const rect = skyRenderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, skyCamera);

        const hits = raycaster.intersectObjects(solarPickables, false);
        if (hits.length > 0) {
            const key = hits[0].object.userData.solarBodyKey;
            if (key) focusSolarBody(key);
        }
    });

    if (planetCloseBtn) {
        planetCloseBtn.addEventListener('click', () => {
            if (planetCardEl) planetCardEl.classList.add('hidden');
        });
    }
    if (solarResetCamBtn) {
        solarResetCamBtn.addEventListener('click', resetSolarOverview);
    }

    // Mode Switching (EARTH–MOON / SOLAR SYSTEM)
    function setSceneMode(nextMode) {
        if (nextMode !== 'earth-moon' && nextMode !== 'solar-system') return;
        state.sceneMode = nextMode;
        const isSolar = nextMode === 'solar-system';

        earthMoonRoot.visible = !isSolar;
        solarSystemRoot.visible = isSolar;

        sceneModeBtns.forEach((btn) => {
            const active = btn.getAttribute('data-scene-mode') === nextMode;
            btn.classList.toggle('bg-[var(--color-dsn-accent)]', active);
            btn.classList.toggle('text-black', active);
            btn.classList.toggle('text-[var(--color-dsn-muted)]', !active);
            btn.classList.toggle('hover:text-white', !active);
        });

        earthMoonOnlyEls.forEach((el) => {
            el.classList.toggle('hidden', isSolar);
        });

        if (isSolar) {
            skyControls.minDistance = 4;
            skyControls.maxDistance = 1200;
            updateSolarSystem(getSimDate());
            resetSolarOverview();
        } else {
            state.focusedSolarBody = null;
            if (planetCardEl) planetCardEl.classList.add('hidden');
            skyControls.minDistance = 5;
            skyControls.maxDistance = 240;
            centerCameraOnEarthMoon();
        }
    }

    sceneModeBtns.forEach((btn) => {
        btn.addEventListener('click', () => setSceneMode(btn.getAttribute('data-scene-mode')));
    });

    // Fullscreen API support
    function syncFullscreenIcons() {
        const active = document.fullscreenElement === viewportEl;
        if (fsEnterIcon) fsEnterIcon.classList.toggle('hidden', active);
        if (fsExitIcon) fsExitIcon.classList.toggle('hidden', !active);
        if (fullscreenBtn) {
            fullscreenBtn.setAttribute('title', active ? 'Вийти з повноекранного режиму' : 'На весь екран');
            fullscreenBtn.setAttribute('aria-label', active ? 'Вийти з повноекранного режиму' : 'На весь екран');
        }
    }

    if (fullscreenBtn && viewportEl) {
        fullscreenBtn.addEventListener('click', async () => {
            try {
                if (document.fullscreenElement === viewportEl) {
                    await document.exitFullscreen();
                } else if (viewportEl.requestFullscreen) {
                    await viewportEl.requestFullscreen();
                }
            } catch (_) {
                // ignore blocked fullscreen attempts
            }
        });
    }

    document.addEventListener('fullscreenchange', () => {
        syncFullscreenIcons();
        onResize();
        requestAnimationFrame(onResize);
    });

    // Unified REAL RATE clock controls
    function syncRateUi() {
        const isLive = state.timeRate === 1 && state.timeDir === 1 && Math.abs(state.scrubOffsetHours) < 0.01;
        if (liveLed) {
            liveLed.className = `led ${isLive ? 'led-ok' : 'led-off'}`;
        }
        rateBtns.forEach((btn) => {
            const active = Number(btn.getAttribute('data-rate')) === state.timeRate;
            btn.classList.toggle('bg-[var(--color-dsn-accent)]', active);
            btn.classList.toggle('text-black', active);
            btn.classList.toggle('font-semibold', active);
            btn.classList.toggle('text-[var(--color-dsn-muted)]', !active);
            btn.classList.toggle('hover:text-white', !active);
        });
        if (dirFwdIcon) dirFwdIcon.classList.toggle('hidden', state.timeDir !== 1);
        if (dirRevIcon) dirRevIcon.classList.toggle('hidden', state.timeDir === 1);
    }

    if (liveResetBtn) {
        liveResetBtn.addEventListener('click', () => {
            state.simTimeMs = Date.now();
            state.timeRate = 1;
            state.timeDir = 1;
            state.scrubOffsetHours = 0;
            state.hours = 0;
            if (slider) slider.value = '0';
            syncRateUi();
            updateOrbitalBodies();
            updateSolarSystem(getSimDate());
            updateTelemetry();
        });
    }

    if (timeDirBtn) {
        timeDirBtn.addEventListener('click', () => {
            state.timeDir = state.timeDir === 1 ? -1 : 1;
            syncRateUi();
        });
    }

    rateBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const nextRate = Number(btn.getAttribute('data-rate'));
            if (Number.isFinite(nextRate) && nextRate > 0) {
                state.timeRate = nextRate;
                syncRateUi();
                updateTelemetry();
            }
        });
    });
    syncRateUi();

    function computeRouteWorldPoints() {
        earthTiltGroup.updateMatrixWorld(true);
        moonGroup.updateMatrixWorld(true);

        const kyivWorld = kyivLocal.clone().applyMatrix4(earth.matrixWorld);
        const washWorld = washLocal.clone().applyMatrix4(earth.matrixWorld);
        const moonCenter = moonGroup.position.clone();

        const kyivNormalWorld = kyivWorld.clone().normalize();
        const washNormalWorld = washWorld.clone().normalize();

        const toEarth = new THREE.Vector3()
            .addVectors(kyivWorld, washWorld)
            .multiplyScalar(0.5)
            .sub(moonCenter)
            .normalize();
        const moonReflectWorld = moonCenter.clone().addScaledVector(toEarth, moonRadius * 1.03);

        const kyivToMoon = moonReflectWorld.clone().sub(kyivWorld).normalize();
        const washToMoon = moonReflectWorld.clone().sub(washWorld).normalize();

        const kyivVisible = kyivNormalWorld.dot(kyivToMoon) > 0.02
            && !segmentIntersectsEarth(kyivWorld.clone().addScaledVector(kyivNormalWorld, 0.04), moonReflectWorld, earthRadius * 0.99);
        const washVisible = washNormalWorld.dot(washToMoon) > 0.02
            && !segmentIntersectsEarth(washWorld.clone().addScaledVector(washNormalWorld, 0.04), moonReflectWorld, earthRadius * 0.99);

        return { kyivWorld, washWorld, moonReflectWorld, reflectNormal: toEarth, kyivVisible, washVisible };
    }

    function refreshRouteGuides() {
        const available = Boolean((state.telemetry && state.telemetry.available) || state.forceMoon);
        if (!available) {
            uplinkGuide.visible = false;
            downlinkGuide.visible = false;
            return;
        }

        const { kyivWorld, washWorld, moonReflectWorld, kyivVisible, washVisible } = computeRouteWorldPoints();
        uplinkGuide.visible = kyivVisible;
        downlinkGuide.visible = washVisible;

        if (kyivVisible) {
            uplinkGuideGeom.setFromPoints([kyivWorld, moonReflectWorld]);
            uplinkGuide.computeLineDistances();
        }
        if (washVisible) {
            downlinkGuideGeom.setFromPoints([moonReflectWorld, washWorld]);
            downlinkGuide.computeLineDistances();
        }
    }

    function centerCameraOnEarthMoon() {
        updateOrbitalBodies();
        const moonPos = moonGroup.position.clone();
        const midTarget = moonPos.clone().multiplyScalar(0.32);

        const dirXZ = new THREE.Vector2(moonPos.x, moonPos.z);
        if (dirXZ.lengthSq() < 0.001) dirXZ.set(1, 0);
        dirXZ.normalize();
        let nx = -dirXZ.y;
        let nz = dirXZ.x;
        if (nz < 0) {
            nx = -nx;
            nz = -nz;
        }

        const aspect = canvasHost.clientWidth / Math.max(canvasHost.clientHeight, 1);
        const dist = aspect < 1.15 ? 92 : 76;
        const idealPos = new THREE.Vector3(
            midTarget.x + nx * dist,
            midTarget.y + 30.0,
            midTarget.z + nz * dist
        );

        state.cameraTween = {
            t: 0,
            duration: 0.75,
            fromPos: skyCamera.position.clone(),
            toPos: idealPos,
            fromTarget: skyControls.target.clone(),
            toTarget: midTarget,
        };
    }

    function syncPingButtonState() {
        if (!pingBtn) return;
        const available = Boolean((state.telemetry && state.telemetry.available) || state.forceMoon);
        pingBtn.disabled = !available || state.pulsing;
    }

    function finishPing(nowSec) {
        if (!state.pulsing) return;
        state.pulsing = false;
        state.lastPingDelay = state.activePingDelay;
        state.lastEchoAt = nowSec;
        radioWave3D.visible = false;
        reflectionRing.visible = false;
        if (state.pingUnlockTimer) {
            clearTimeout(state.pingUnlockTimer);
            state.pingUnlockTimer = null;
        }
        syncPingButtonState();
    }

    function updateTelemetry() {
        const date = getSimDate();
        state.telemetry = moonTelemetry(date);
        const t = state.telemetry;
        const available = Boolean(t.available || state.forceMoon);
        const simActive = state.forceMoon && !t.available;

        if (statusLed) {
            statusLed.className = `led ${available ? 'led-ok' : 'led-off'}`;
        }
        if (statusText) statusText.textContent = available ? 'ДОСТУПНО' : 'НЕДОСТУПНО';
        syncPingButtonState();

        const displayAlt = simActive ? 32.0 : t.altitude;
        const displaySnr = simActive ? 9.4 : t.snr;

        if (telemetryEls.az) telemetryEls.az.textContent = `${t.azimuth.toFixed(2)} deg`;
        if (telemetryEls.el) telemetryEls.el.textContent = `${displayAlt.toFixed(2)} deg`;
        if (telemetryEls.dist) telemetryEls.dist.textContent = `${Math.round(t.distanceKm).toLocaleString('uk-UA')} km`;
        if (telemetryEls.delay) telemetryEls.delay.textContent = `${t.delaySec.toFixed(3)} s`;
        if (telemetryEls.doppler) telemetryEls.doppler.textContent = `${t.dopplerHz.toFixed(2)} Hz`;
        if (telemetryEls.snr) telemetryEls.snr.textContent = available ? `${displaySnr.toFixed(1)} dB` : 'n/a';
        if (telemetryEls.timer) {
            telemetryEls.timer.textContent = simActive
                ? 'SIMULATION // ACTIVE'
                : available
                    ? `SET ${formatDuration(t.setInSec)}`
                    : `RISE ${formatDuration(t.riseInSec)}`;
        }

        const formattedUtc = formatUtcDateTime(date);
        if (clockEl) clockEl.textContent = formattedUtc;
        if (simClockEl) simClockEl.textContent = formattedUtc;
    }

    function startPing() {
        if (!state.telemetry) updateTelemetry();
        if (!state.telemetry) return;
        const available = Boolean(state.telemetry.available || state.forceMoon);
        if (!available || state.pulsing) return;

        const rawDelay = state.telemetry.delaySec || 2.48;
        state.activePingDelay = Math.max(2.15, Math.min(2.56, rawDelay));
        state.pulsing = true;
        state.pulseT = 0;
        state.pulseStartMs = performance.now();
        radioWave3D.visible = true;
        syncPingButtonState();

        // Hard wall-clock failsafe so НАДІСЛАТИ СИГНАЛ can NEVER stick disabled even if tab is backgrounded
        if (state.pingUnlockTimer) clearTimeout(state.pingUnlockTimer);
        const sweepDurationMs = Math.ceil((state.activePingDelay + 0.24) * 1000) + 120;
        state.pingUnlockTimer = setTimeout(() => {
            finishPing(performance.now() / 1000);
        }, sweepDurationMs);
    }

    if (slider) {
        slider.addEventListener('input', () => {
            state.scrubOffsetHours = Number(slider.value);
            state.hours = state.scrubOffsetHours;
            syncRateUi();
            updateOrbitalBodies();
            if (state.sceneMode === 'solar-system') {
                updateSolarSystem(getSimDate());
            }
            updateTelemetry();
        });
    }
    if (forceToggle) {
        forceToggle.addEventListener('change', () => {
            state.forceMoon = Boolean(forceToggle.checked);
            updateTelemetry();
            if (state.forceMoon) {
                centerCameraOnEarthMoon();
            }
        });
    }
    if (pingBtn) pingBtn.addEventListener('click', startPing);

    function onResize() {
        const w = Math.max(1, canvasHost.clientWidth);
        const h = Math.max(1, canvasHost.clientHeight);
        skyRenderer.setSize(w, h);
        skyCamera.aspect = w / h;
        skyCamera.updateProjectionMatrix();
    }
    window.addEventListener('resize', onResize);
    if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(onResize).observe(canvasHost);
    }

    let last = performance.now();
    function animate(now) {
        requestAnimationFrame(animate);

        const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
        last = now;
        const nowSec = now / 1000;

        // Advance unified simulation clock (REAL RATE = 1x, or accelerated/reversed via REAL RATE bar)
        state.elapsedRealSec += dt;
        state.simTimeMs += dt * 1000 * state.timeRate * state.timeDir;

        const simDate = getSimDate();
        const wholeSec = Math.floor(simDate.getTime() / 1000);
        if (wholeSec !== state.lastClockRenderSec) {
            state.lastClockRenderSec = wholeSec;
            const formattedUtc = formatUtcDateTime(simDate);
            if (simClockEl) simClockEl.textContent = formattedUtc;
            if (clockEl) clockEl.textContent = formattedUtc;
        }

        // Sync moon telemetry smoothly when time-warping
        if (state.timeRate > 1 && now - state.lastTelemetrySyncMs > 300) {
            state.lastTelemetrySyncMs = now;
            updateTelemetry();
        }

        if (state.sceneMode === 'earth-moon') {
            updateOrbitalBodies();
            refreshRouteGuides();
        } else {
            const focusedEntry = state.focusedSolarBody ? solarBodies.get(state.focusedSolarBody) : null;
            const prevFocusPos = focusedEntry ? focusedEntry.group.position.clone() : null;

            updateSolarSystem(simDate);

            // Smoothly carry camera & OrbitControls target along with moving focused planet
            if (focusedEntry && prevFocusPos && !state.cameraTween) {
                const delta = focusedEntry.group.position.clone().sub(prevFocusPos);
                skyCamera.position.add(delta);
                skyControls.target.add(delta);
            }
        }

        if (state.cameraTween) {
            state.cameraTween.t += dt;
            const u = Math.min(1, state.cameraTween.t / state.cameraTween.duration);
            const ease = 1 - Math.pow(1 - u, 3);
            skyCamera.position.lerpVectors(state.cameraTween.fromPos, state.cameraTween.toPos, ease);
            skyControls.target.lerpVectors(state.cameraTween.fromTarget, state.cameraTween.toTarget, ease);
            if (u >= 1) {
                state.cameraTween = null;
            }
        }

        skyControls.update();

        const pinScale = 1 + 0.16 * Math.sin(nowSec * 3.4);
        kyivPin.userData.ring.scale.setScalar(pinScale);
        washPin.userData.ring.scale.setScalar(1 + 0.16 * Math.cos(nowSec * 3.4));

        // Dynamic wall-clock driven 3D wave & TX/RX sweep: Kyiv (Earth) -> Moon -> Washington (Earth)
        if (state.pulsing) {
            state.pulseT = Math.max(0, (now - state.pulseStartMs) / 1000);
            const delay = state.activePingDelay;
            const sweepTotal = delay + 0.18;
            const half = delay / 2;
            const { kyivWorld, washWorld, moonReflectWorld, reflectNormal, kyivVisible, washVisible } = computeRouteWorldPoints();

            if (state.pulseT <= half) {
                const k = state.pulseT / half;
                radioWave3D.visible = kyivVisible;
                if (kyivVisible) {
                    updateRadioWave3D(radioWave3D, kyivWorld, moonReflectWorld, k, nowSec, false);
                }
                reflectionRing.visible = false;
            } else if (state.pulseT <= delay) {
                const k = (state.pulseT - half) / half;
                radioWave3D.visible = washVisible;
                if (washVisible) {
                    updateRadioWave3D(radioWave3D, moonReflectWorld, washWorld, k, nowSec, true);
                }

                const bounceAge = state.pulseT - half;
                if (bounceAge < 0.55) {
                    const bNorm = bounceAge / 0.55;
                    reflectionRing.visible = true;
                    reflectionRing.position.copy(moonReflectWorld);
                    reflectionRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), reflectNormal);
                    reflectionRing.scale.setScalar(0.8 + bNorm * 2.2);
                    reflectionRing.material.opacity = (1 - bNorm) * 0.85;
                } else {
                    reflectionRing.visible = false;
                }
            } else if (state.pulseT <= sweepTotal) {
                radioWave3D.visible = false;
                reflectionRing.visible = false;
            } else {
                finishPing(nowSec);
            }
        }

        if (antCtx) {
            const { w, h, dpr } = syncHiDpiCanvas(antCanvas, antennaHost.clientWidth, antennaHost.clientHeight);
            renderAntenna2D(antCtx, w, h, dpr, nowSec, state);
        }

        if (scope && scopeCtx) {
            const { w, h, dpr } = syncHiDpiCanvas(scope, scope.clientWidth || 640, scope.clientHeight || 260);
            if (state.waveMode === 'ligo') {
                renderOscillogramPlot(scopeCtx, w, h, dpr, nowSec, state);
            } else {
                renderEmWavePlot(scopeCtx, w, h, dpr, nowSec, state);
            }
        }

        skyRenderer.render(skyScene, skyCamera);
    }

    if (forceToggle && forceToggle.checked) {
        state.forceMoon = true;
    }
    updateTelemetry();
    centerCameraOnEarthMoon();
    requestAnimationFrame(animate);
    setInterval(updateTelemetry, 5000);
}

function bootLiveScene() {
    const root = document.querySelector('[data-live-root]');
    if (root && !root.dataset.liveBooted) {
        root.dataset.liveBooted = '1';
        initLiveScene(root);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootLiveScene);
} else {
    bootLiveScene();
}
