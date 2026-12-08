/* Prumo: erga o prédio andar por andar. Um toque solta a laje; o que sobra para fora é cortado. */
(() => {
'use strict';
const { clamp, easeOut, easeOutBack, hash, hex, mix, rgb, rr } = VJ.util;
const HL = 640, SH = 24, TAU = Math.PI * 2, rnd = Math.random, LOCK = 0.6;
const BONE = '#F2EEE6', ACC = '#FFB86B';
const FONT = "'Outfit',system-ui,sans-serif";

let W = 300, scale = 1, GY = 520, ctx = null;
const STOPS = [0, 12, 28, 50];
const SK = [['#151A31', '#37293F'], ['#0F1428', '#261E3A'], ['#090C1B', '#151633'], ['#05060E', '#0B0D1F']].map(p => p.map(hex));
function skyAt(a) { let i = 0; while (i < STOPS.length - 2 && a > STOPS[i + 1]) i++; let t = clamp((a - STOPS[i]) / (STOPS[i + 1] - STOPS[i]), 0, 1); t = t * t * (3 - 2 * t); return [mix(SK[i][0], SK[i + 1][0], t), mix(SK[i][1], SK[i + 1][1], t)]; }
const F0 = hex('#3B3350'), F1 = hex('#EBA964');
const floorCol = i => mix(F0, F1, 0.5 - 0.5 * Math.cos(i * Math.PI / 9));

const STARS = []; for (let i = 0; i < 110; i++) STARS.push({ x: rnd(), y: rnd() * 0.8, r: 0.5 + rnd() * 1.1, ph: rnd() * 6.28 });
const pieces = []; for (let i = 0; i < 14; i++) pieces.push({ on: false, x: 0, wy: 0, w: 0, vx: 0, vy: 0, rot: 0, vr: 0, i: 0, age: 0, hit: false });
const parts = []; for (let i = 0; i < 140; i++) parts.push({ on: false, type: 0, x: 0, wy: 0, vx: 0, vy: 0, life: 0, max: 1, size: 3 });
const G = { slabs: [], cur: null, n: 0, score: 0, streak: 0, w0: 150, lock: 0, landT: 9, cam: 0, z: 1, alt: 0, shake: 0, flash: 0, t: 0, rings: [], pops: [], dir: 1, plane: null, planeT: 6, demo: true };

/* ----- som ----- */
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
let A = null;
const sfx = {
  drop() { A.voice({ type: 'sine', f1: 150, f2: 52, dur: 0.16, vol: 0.42 }); A.noise({ dur: 0.1, vol: 0.14, ft: 'lowpass', freq: 600 }); },
  cut() { A.noise({ dur: 0.18, vol: 0.09, ft: 'highpass', freq: 1400 }); A.voice({ type: 'triangle', f1: 280, f2: 110, dur: 0.14, vol: 0.07 }); },
  perfect(k) { const b = 392 * Math.pow(2, PENTA[Math.min(k, PENTA.length - 1)] / 12); A.voice({ type: 'sine', f1: b, dur: 0.5, vol: 0.2, send: 0.4 }); A.voice({ type: 'sine', f1: b * 2, dur: 0.3, vol: 0.06, at: 0.05, send: 0.3 }); },
  bonus() { A.voice({ type: 'sine', f1: 1174.7, dur: 0.22, vol: 0.1, at: 0.1, send: 0.35 }); A.voice({ type: 'sine', f1: 1568, dur: 0.3, vol: 0.08, at: 0.18, send: 0.4 }); },
  over() { A.voice({ type: 'sine', f1: 120, f2: 38, dur: 0.7, vol: 0.45 }); A.noise({ dur: 0.4, vol: 0.2, ft: 'lowpass', freq: 500 }); A.voice({ type: 'triangle', f1: 294, f2: 147, dur: 0.6, vol: 0.08, send: 0.3 }); },
};

/* ----- regra (a mesma do jogo original) ----- */
function newTower() {
  const w0 = Math.min(150, Math.round(W * 0.5)); G.w0 = w0;
  G.slabs = [{ x: W / 2 - w0 / 2, w: w0, i: 0, shine: 0 }]; G.n = 0; G.score = 0; G.streak = 0; G.landT = 9; G.demo = false;
  for (const p of pieces) p.on = false; for (const p of parts) p.on = false; G.rings.length = 0; G.pops.length = 0;
  spawnCur();
}
function demoTower() {
  newTower(); G.demo = true;
  let x = G.slabs[0].x, w = G.w0;
  for (let i = 1; i <= 7; i++) { if (i % 2 === 0) { const c = 3 + hash(i * 7) % 5; w -= c; if (hash(i) & 1) x += c; } G.slabs.push({ x, w, i, shine: 0 }); }
  G.n = 7; spawnCur(); G.cur.w = G.slabs[7].w;
}
function spawnCur() {
  const top = G.slabs[G.n]; G.dir = -G.dir;
  G.cur = { x: G.dir > 0 ? -top.w * 0.5 : W - top.w * 0.5, w: top.w, dir: G.dir, i: G.n + 1 };
  G.lock = G.n === 0 ? 0.35 : LOCK;
}
const speed = () => Math.min(160 + 5 * G.n, 360) * clamp(W / 300, 1, 1.25);
function spawnPiece(x, wy, w, vx, i) {
  let p = null; for (const q of pieces) if (!q.on) { p = q; break; } if (!p) p = pieces[0];
  p.on = true; p.x = x; p.wy = wy; p.w = w; p.vx = vx; p.vy = 50; p.rot = 0; p.vr = (vx > 0 ? 1 : -1) * (1.2 + rnd() * 2.2); p.i = i; p.age = 0; p.hit = false;
}
function addP(type, x, wy, vx, vy, life, size) {
  let p = null; for (const q of parts) if (!q.on) { p = q; break; } if (!p) return;
  p.on = true; p.type = type; p.x = x; p.wy = wy; p.vx = vx; p.vy = vy; p.life = life; p.max = life; p.size = size;
}
const MSGS = [[0, 'Toda obra começa pelo primeiro andar.'], [3, 'A laje escapou. Acontece nas melhores obras.'], [10, 'Daqui de cima já se vê a cidade inteira.'], [20, 'O prédio passou das nuvens.'], [35, 'O edifício mais alto da cidade é seu.']];
function msgFor(s) { let m = MSGS[0][1]; for (const e of MSGS) if (s >= e[0]) m = e[1]; return m; }

function drop() {
  if (vj.state !== 'play' || G.lock > 0 || !G.cur) return;
  const top = G.slabs[G.n], c = G.cur, dx = c.x - top.x, tol = G.n < 5 ? 9 : 6, lvl = (G.n + 2) * SH;
  let nx, nw, perfect = false, bonus = 0;
  if (Math.abs(dx) <= tol) {
    perfect = true; G.streak++; nx = top.x; nw = c.w;
    if (G.streak >= 2) { nw = Math.min(G.w0, c.w + 6); nx = top.x + top.w / 2 - nw / 2; }
    if (G.streak % 3 === 0) bonus = 1;
  } else {
    const L = Math.max(c.x, top.x), R = Math.min(c.x + c.w, top.x + top.w), ow = R - L;
    if (ow <= 0.5) { spawnPiece(c.x, lvl, c.w, dx > 0 ? 70 : -70, c.i); G.cur = null; G.streak = 0; endGame(); return; }
    if (c.x < L - 0.01) spawnPiece(c.x, lvl, L - c.x, -(45 + rnd() * 40), c.i);
    if (c.x + c.w > R + 0.01) spawnPiece(R, lvl, c.x + c.w - R, 45 + rnd() * 40, c.i);
    nx = L; nw = ow; G.streak = 0; sfx.cut();
    for (let k = 0; k < 5; k++) addP(0, (k & 1 ? R : L) + (rnd() - 0.5) * 8, lvl - SH * 0.4, (k & 1 ? 1 : -1) * (15 + rnd() * 35), 10 + rnd() * 30, 0.5 + rnd() * 0.4, 1.5 + rnd() * 2);
  }
  G.n++;
  G.slabs.push({ x: nx, w: nw, i: G.n, shine: perfect ? 1 : 0 });
  G.score += 1 + bonus; vj.setScore(G.score); G.landT = 0; G.shake = perfect ? 1.5 : 3;
  sfx.drop(); vj.haptic(perfect ? 14 : 8);
  for (let k = 0; k < 5; k++) addP(0, nx + rnd() * nw, lvl - SH, (rnd() - 0.5) * 50, 8 + rnd() * 22, 0.45 + rnd() * 0.4, 1.2 + rnd() * 2);
  if (perfect) {
    G.rings.push({ x: nx, w: nw, wy: lvl - SH, t: 0 });
    for (let k = 0; k < 9; k++) addP(1, nx + rnd() * nw, lvl - SH * 0.5, (rnd() - 0.5) * 110, 30 + rnd() * 90, 0.6 + rnd() * 0.5, 1.2 + rnd() * 1.6);
    G.pops.push({ t: 0, text: G.streak >= 2 ? 'NO PRUMO ×' + G.streak : 'NO PRUMO', x: nx + nw / 2, wy: lvl + 8, col: BONE });
    sfx.perfect(G.streak - 1);
    if (bonus) { G.pops.push({ t: -0.12, text: 'BÔNUS +1', x: nx + nw / 2, wy: lvl + 30, col: ACC }); sfx.bonus(); }
  }
  spawnCur();
}
function endGame() {
  G.shake = 7; G.flash = 0.3; sfx.over(); vj.haptic([30, 40, 60]);
  vj.over(G.score, { msg: msgFor(G.score), delay: 1300 });
}

function moveCur(dt, v) {
  const c = G.cur; if (!c) return;
  c.x += c.dir * v * dt; const lo = -c.w * 0.5, hi = W - c.w * 0.5;
  if (c.x > hi) { c.x = hi - (c.x - hi); c.dir = -1; } else if (c.x < lo) { c.x = lo + (lo - c.x); c.dir = 1; }
}
function update(dt) {
  G.t += dt;
  const st = vj.state;
  G.alt += (G.n - G.alt) * (1 - Math.exp(-dt * 2.2));
  let camT = 0, zT = 1;
  if (st === 'play') camT = Math.max(0, HL * 0.5 - GY + (G.n + 1) * SH);
  else if (st === 'over') zT = clamp((GY - 150) / ((G.n + 1) * SH + 14), 0.22, 1);
  G.cam += (camT - G.cam) * (1 - Math.exp(-dt * (st === 'over' ? 3 : 5)));
  G.z += (zT - G.z) * (1 - Math.exp(-dt * 3));
  G.landT += dt; G.shake = Math.max(0, G.shake - dt * 22); G.flash = Math.max(0, G.flash - dt * 2.2);
  for (const s of G.slabs) if (s.shine > 0) s.shine = Math.max(0, s.shine - dt * 2);
  if (st === 'play') { if (G.lock > 0) G.lock = Math.max(0, G.lock - dt); moveCur(dt, speed()); }
  else if (st === 'start') { moveCur(dt, 110); G.lock = 0; }
  for (const p of pieces) {
    if (!p.on) continue; p.age += dt; p.vy -= 900 * dt; p.wy += p.vy * dt; p.x += p.vx * dt; p.rot += p.vr * dt;
    if (!p.hit && p.wy - SH <= 0 && p.vy < 0) { p.hit = true; p.wy = SH; p.vy = -p.vy * 0.25; p.vx *= 0.5; p.vr *= 0.4; }
    if (p.age > 1.9 || p.wy < -HL * 2) p.on = false;
  }
  for (const p of parts) {
    if (!p.on) continue; p.life -= dt; if (p.life <= 0) { p.on = false; continue; }
    p.vy -= (p.type === 1 ? 160 : 40) * dt; p.x += p.vx * dt; p.wy += p.vy * dt;
  }
  for (let i = G.rings.length - 1; i >= 0; i--) { const r = G.rings[i]; r.t += dt * 2.2; if (r.t >= 1) G.rings.splice(i, 1); }
  for (let i = G.pops.length - 1; i >= 0; i--) { const p = G.pops[i]; p.t += dt; if (p.t > 1.1) G.pops.splice(i, 1); }
  // um avião cruza o céu de vez em quando
  if (!G.plane) { G.planeT -= dt; if (G.planeT <= 0) { const d = rnd() < 0.5 ? 1 : -1; G.plane = { x: d > 0 ? -20 : W + 20, y: HL * (0.1 + rnd() * 0.22), dir: d }; G.planeT = 14 + rnd() * 10; } }
  else { G.plane.x += G.plane.dir * 26 * dt; G.plane.y -= 1.2 * dt; if (G.plane.x < -30 || G.plane.x > W + 30) G.plane = null; }
}

/* ----- desenho ----- */
function drawSky() {
  const sk = skyAt(G.alt), alt = G.alt;
  const g = ctx.createLinearGradient(0, 0, 0, HL); g.addColorStop(0, rgb(sk[0])); g.addColorStop(1, rgb(sk[1])); ctx.fillStyle = g; ctx.fillRect(0, 0, W, HL);
  const sa = 0.45 + 0.55 * clamp(alt / 24, 0, 1);
  ctx.fillStyle = BONE;
  for (const s of STARS) { ctx.globalAlpha = sa * (0.35 + 0.4 * Math.sin(G.t * 1.3 + s.ph) + 0.25); ctx.beginPath(); ctx.arc(s.x * W, (s.y * HL + alt * 1.4) % (HL * 0.86), s.r, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;
  // lua
  const mx = W * 0.8, my = HL * 0.3 + alt * 2.2;
  if (my < HL) {
    const rg = ctx.createRadialGradient(mx, my, 10, mx, my, 70); rg.addColorStop(0, 'rgba(242,238,230,.16)'); rg.addColorStop(1, 'rgba(242,238,230,0)');
    ctx.fillStyle = rg; ctx.fillRect(mx - 70, my - 70, 140, 140);
    ctx.fillStyle = '#EDE7DA'; ctx.beginPath(); ctx.arc(mx, my, 15, 0, TAU); ctx.fill();
  }
  if (G.plane) { const p = G.plane, on = (G.t * 1.6) % 1 < 0.18; ctx.fillStyle = on ? '#FF6B5E' : 'rgba(242,238,230,.55)'; ctx.beginPath(); ctx.arc(p.x, p.y, on ? 1.8 : 1.1, 0, TAU); ctx.fill(); }
  skyline(mix(sk[1], [14, 16, 26], 0.45), GY + alt * SH * 0.16, 0.6, 46, 1);
  skyline(mix(sk[1], [10, 11, 18], 0.72), GY + alt * SH * 0.26, 0.85, 34, 2);
}
function skyline(col, base, hk, step, seed) {
  if (base - 170 * hk > HL) return;
  ctx.fillStyle = rgb(col);
  const n = Math.ceil(W / step) + 1;
  for (let k = -1; k < n; k++) {
    const h = hash(k * 131 + seed * 977), bw = step - 4 + (h % 9), bh = (36 + (h >>> 4) % 120) * hk, x = k * step + (h >>> 12) % 8;
    ctx.fillRect(x, base - bh, bw, bh + 4);
  }
  ctx.fillStyle = 'rgba(255,214,150,.5)';
  for (let k = -1; k < n; k++) {
    const h = hash(k * 131 + seed * 977), bw = step - 4 + (h % 9), bh = (36 + (h >>> 4) % 120) * hk, x = k * step + (h >>> 12) % 8;
    for (let j = 0; j < 4; j++) { const hh = hash(h + j * 53); if (hh % 3) continue; const wx = x + 4 + hh % Math.max(1, bw - 9), wy = base - bh + 6 + (hh >>> 8) % Math.max(1, bh - 12); if (wy < base - 4) ctx.fillRect(wx, wy, 1.6, 2.4); }
  }
}
function slabOff(i) { const d = G.n - i; if (d > 7 || G.landT > 1.2) return 0; return 4 * Math.exp(-9 * G.landT) * Math.cos(20 * G.landT) * Math.pow(0.5, d); }
function drawFloor(x, y, w, i, shine, alpha) {
  const c = floorCol(i);
  ctx.globalAlpha = alpha;
  rr(ctx, x, y, w, SH - 1.5, 3); ctx.fillStyle = rgb(c); ctx.fill();
  ctx.fillStyle = rgb(mix(c, [255, 255, 255], 0.22)); ctx.fillRect(x + 2, y, w - 4, 1.4);
  ctx.fillStyle = rgb(mix(c, [0, 0, 0], 0.28)); ctx.fillRect(x + 2, y + SH - 4.5, w - 4, 3);
  const nwin = Math.floor((w - 12) / 16);
  if (nwin > 0) {
    const pad = (w - nwin * 16 + 10) / 2;
    for (let k = 0; k < nwin; k++) {
      const lit = hash(i * 57 + k * 13) % 5 < 3;
      ctx.fillStyle = lit ? 'rgba(255,232,190,.92)' : rgb(mix(c, [8, 9, 16], 0.55));
      ctx.fillRect(x + pad + k * 16, y + 6.5, 6, 8.5);
    }
  }
  if (shine > 0) {
    ctx.save(); rr(ctx, x, y, w, SH - 1.5, 3); ctx.clip();
    const sx = x + (1 - shine) * (w + 50) - 25; ctx.fillStyle = 'rgba(255,255,255,' + (0.45 * Math.sin(shine * Math.PI)).toFixed(3) + ')';
    ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(sx + 16, y); ctx.lineTo(sx + 4, y + SH); ctx.lineTo(sx - 12, y + SH); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.globalAlpha = 1;
}
function label(s, x, y, size, col, weight) {
  ctx.font = (weight || 500) + ' ' + size + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  try { ctx.letterSpacing = '2px'; } catch (e) {}
  ctx.fillStyle = 'rgba(8,9,14,.55)'; ctx.fillText(s, x, y + 1.5); ctx.fillStyle = col; ctx.fillText(s, x, y);
  try { ctx.letterSpacing = '0px'; } catch (e) {}
}
function drawWorld() {
  const z = G.z, vis = W / 2 / z + 80, gy = GY + G.cam;
  ctx.save();
  if (G.shake > 0.05) ctx.translate((rnd() - 0.5) * G.shake, (rnd() - 0.5) * G.shake);
  ctx.translate(W / 2, GY); ctx.scale(z, z); ctx.translate(-W / 2, -GY);
  // chão
  ctx.fillStyle = '#0A0B12'; ctx.fillRect(W / 2 - vis, gy, vis * 2, HL * 4);
  ctx.fillStyle = 'rgba(242,238,230,.14)'; ctx.fillRect(W / 2 - vis, gy, vis * 2, 1);
  const b = G.slabs[0];
  if (b) { ctx.fillStyle = '#1E2030'; ctx.fillRect(b.x - 10, gy - 4, b.w + 20, 5); }
  for (let i = 0; i < G.slabs.length; i++) {
    const s = G.slabs[i], y = gy - (i + 1) * SH + slabOff(i), sy = GY + (y - GY) * z;
    if (sy < -SH * 2 || sy > HL + 20) continue;
    drawFloor(s.x, y, s.w, s.i, s.shine, 1);
  }
  // antena com luz de obstáculo no topo
  const ts = G.slabs[G.n];
  if (ts && !G.cur) { const px = ts.x + ts.w / 2, py = gy - (G.n + 1) * SH; ctx.fillStyle = 'rgba(242,238,230,.6)'; ctx.fillRect(px - 0.6, py - 22, 1.2, 22); ctx.fillStyle = (G.t * 1.2) % 1 < 0.5 ? '#FF6B5E' : 'rgba(255,107,94,.25)'; ctx.beginPath(); ctx.arc(px, py - 23, 2, 0, TAU); ctx.fill(); }
  // laje em movimento, pendurada no cabo
  const c = G.cur;
  if (c) {
    const lk = vj.state === 'play' ? G.lock / LOCK : 0, y = gy - (c.i + 1) * SH - 3 - lk * 30, a = 1 - lk * 0.6, cx = c.x + c.w / 2;
    ctx.globalAlpha = a * 0.3; ctx.fillStyle = BONE; ctx.fillRect(cx - 0.5, y - HL, 1, HL); ctx.globalAlpha = a;
    ctx.shadowColor = 'rgba(255,184,107,.55)'; ctx.shadowBlur = 16 * scale;
    rr(ctx, c.x, y, c.w, SH - 1.5, 3); ctx.fillStyle = ACC; ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(c.x + 2, y, c.w - 4, 1.4); ctx.globalAlpha = 1;
  }
  for (const p of pieces) {
    if (!p.on) continue;
    ctx.save(); ctx.translate(p.x + p.w / 2, gy - p.wy + SH / 2); ctx.rotate(p.rot);
    drawFloor(-p.w / 2, -SH / 2, p.w, p.i, 0, p.age > 1.1 ? Math.max(0, 1 - (p.age - 1.1) / 0.8) : 1); ctx.restore();
  }
  for (const r of G.rings) {
    const e = easeOut(r.t) * 12, y = gy - r.wy;
    rr(ctx, r.x - e, y - e, r.w + e * 2, SH + e * 2, 4 + e); ctx.lineWidth = 2 * (1 - r.t) + 0.4; ctx.strokeStyle = 'rgba(255,184,107,' + (1 - r.t).toFixed(3) + ')'; ctx.stroke();
  }
  for (const p of parts) {
    if (!p.on) continue; const a = clamp(p.life / p.max, 0, 1);
    ctx.globalAlpha = a * (p.type ? 1 : 0.5); ctx.fillStyle = p.type ? '#FFD9A3' : BONE; ctx.beginPath(); ctx.arc(p.x, gy - p.wy, p.size, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const p of G.pops) {
    if (p.t < 0) continue; const k = p.t / 1.1, y = gy - p.wy - easeOut(k) * 26, s = 12 * (0.8 + 0.2 * easeOutBack(Math.min(1, p.t * 5)));
    ctx.globalAlpha = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4; label(p.text, p.x, y, s, p.col);
  }
  ctx.globalAlpha = 1; ctx.restore();
}
function draw(c) {
  ctx = c; ctx.scale(scale, scale);
  drawSky(); drawWorld();
  if (G.flash > 0) { ctx.fillStyle = 'rgba(242,238,230,' + (G.flash * 0.4).toFixed(3) + ')'; ctx.fillRect(0, 0, W, HL); }
}
function resize(w, h) {
  const oldW = W; scale = h / HL; W = w / scale; GY = HL * 0.74 - (vj ? vj.safeB : 0) * 0.6 / scale;
  if (Math.abs(oldW - W) > 0.01) { const d = (W - oldW) / 2; for (const s of G.slabs) s.x += d; if (G.cur) G.cur.x += d; for (const p of pieces) p.x += d; for (const r of G.rings) r.x += d; }
}

let vj = null;
vj = VJ.create({
  title: 'Prumo', tagline: 'Erga o prédio andar por andar. Solte cada laje no prumo.', accent: ACC, unit: ['andar', 'andares'],
  rank: { url: 'https://script.google.com/macros/s/AKfycbwt3vHhHNXw-QENhINZwur2GnmpcLSSYLxUJ2U4cj8dDar7cq7BlskBKsBCce4ktAyt8g/exec', jogo: 'empilhar', prefix: 'empilhar_', uidKey: 'jogos_uid' },
  resize, update, draw,
  onStart() { newTower(); G.flash = 0; if (vj.rank.best === 0) vj.hint('Toque para soltar a laje'); },
  onHome() { demoTower(); },
});
A = vj.audio;
resize(vj.w, vj.h); demoTower();
vj.canvas.addEventListener('pointerdown', e => { e.preventDefault(); if (vj.state === 'play') { drop(); if (G.n >= 2) vj.hint(null); } });
document.addEventListener('keydown', e => {
  if (vj.state !== 'play' || vj.sheet) return; const k = e.key;
  if (k === ' ' || k === 'Enter' || k === 'ArrowDown') { e.preventDefault(); if (!e.repeat) { drop(); if (G.n >= 2) vj.hint(null); } }
});
if (/[?&]demo/.test(location.search)) window.__dbg = () => ({ state: vj.state, n: G.n, score: G.score, lock: G.lock, cur: G.cur, top: G.slabs[G.n], W, scale, best: vj.rank.best, rank: vj.rank.state });
})();
