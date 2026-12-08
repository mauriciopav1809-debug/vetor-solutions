/* Abdução: um toque dá impulso ao disco voador; passe pelos vãos entre os pilares de pedra. */
(() => {
'use strict';
const { clamp, easeOut, hash, rr } = VJ.util;
const HL = 640, GROUND_H = 92, GT = HL - GROUND_H;
const GRAV = 1450, FLAP = 385, VMAX = 600, GAP = 154, PIPE_W = 58, SPACING = 212; // física do jogo original
const TAU = Math.PI * 2, rnd = Math.random;
const BONE = '#F2EEE6', ACC = '#B9F58C';
const FONT = "'Outfit',system-ui,sans-serif";

let ctx = null, W = 300, scale = 1, vj = null, A = null;
const G = { t: 0, score: 0, camX: 0, pipes: [], lastGy: 320, ship: { x: 90, y: 300, vy: 0, rot: 0, flap: 0 }, parts: [], shake: 0, flash: 0, dead: false, deadT: 0, landed: false, tail: 0, pipeIdx: 0, mile: null, beam: 1 };
const STARS = []; for (let i = 0; i < 90; i++) STARS.push({ x: rnd(), y: rnd() * 0.74, r: 0.5 + rnd() * 1.1, ph: rnd() * 6.28 });

/* ----- pilotos: figuras do folclore e da ufologia brasileira, em desenho próprio ----- */
const PILOTS = ['ET de Varginha', 'Chupa-cabra', 'Saci', 'Curupira', 'Lobisomem'];
let pilotIdx = 0;
try { const v = parseInt(localStorage.getItem('vdl_pilot'), 10); if (v >= 0 && v < PILOTS.length) pilotIdx = v; } catch (e) {}
function drawPilot(c, i, r) { // busto dentro de um círculo de raio r, centrado na origem
  const e = (x, y, rx, ry, rot, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x * r, y * r, rx * r, ry * r, rot || 0, 0, TAU); c.fill(); };
  const tri = (pts, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(pts[0] * r, pts[1] * r); c.lineTo(pts[2] * r, pts[3] * r); c.lineTo(pts[4] * r, pts[5] * r); c.closePath(); c.fill(); };
  if (i === 0) { // ET de Varginha: pele marrom, três saliências na cabeça, olhos vermelhos
    e(0, 1.05, 0.5, 0.5, 0, '#5E3826');
    e(-0.42, -0.5, 0.26, 0.3, 0, '#7B4C33'); e(0, -0.62, 0.28, 0.34, 0, '#7B4C33'); e(0.42, -0.5, 0.26, 0.3, 0, '#7B4C33');
    e(0, 0.05, 0.78, 0.66, 0, '#8A583C');
    e(-0.32, 0.05, 0.22, 0.3, 0.35, '#D62828'); e(0.32, 0.05, 0.22, 0.3, -0.35, '#D62828');
    e(-0.36, -0.03, 0.06, 0.09, 0, '#FF9B8F'); e(0.28, -0.03, 0.06, 0.09, 0, '#FF9B8F');
    e(0, 0.5, 0.12, 0.03, 0, '#4A2A1C');
  } else if (i === 1) { // Chupa-cabra: verde-acinzentado, crista de espinhos, presas
    e(0, 1.05, 0.5, 0.5, 0, '#4C6A4E');
    for (let k = -2; k <= 2; k++) tri([k * 0.26 - 0.14, -0.45, k * 0.3, -1.02 + Math.abs(k) * 0.12, k * 0.26 + 0.14, -0.45], '#35503A');
    e(0, 0.05, 0.72, 0.68, 0, '#7C9C76');
    e(-0.3, 0, 0.2, 0.3, 0.5, '#0E1014'); e(0.3, 0, 0.2, 0.3, -0.5, '#0E1014');
    e(-0.34, -0.1, 0.05, 0.07, 0, '#F2EEE6'); e(0.26, -0.1, 0.05, 0.07, 0, '#F2EEE6');
    tri([-0.16, 0.42, -0.08, 0.72, 0, 0.42], '#F2EEE6'); tri([0, 0.42, 0.08, 0.72, 0.16, 0.42], '#F2EEE6');
  } else if (i === 2) { // Saci: gorro vermelho e cachimbo
    e(0, 1.05, 0.5, 0.5, 0, '#3E271B');
    e(0, 0.12, 0.68, 0.64, 0, '#5C3B29');
    c.fillStyle = '#D8362B'; c.beginPath(); c.moveTo(-0.74 * r, -0.2 * r); c.quadraticCurveTo(-0.5 * r, -1.2 * r, 0.3 * r, -0.95 * r); c.quadraticCurveTo(0.95 * r, -0.8 * r, 1.0 * r, -0.2 * r); c.quadraticCurveTo(0.8 * r, -0.55 * r, 0.74 * r, -0.2 * r); c.closePath(); c.fill();
    e(0, -0.22, 0.78, 0.13, 0, '#B32A22');
    e(-0.26, 0.12, 0.13, 0.15, 0, '#F2EEE6'); e(0.26, 0.12, 0.13, 0.15, 0, '#F2EEE6'); e(-0.24, 0.14, 0.06, 0.07, 0, '#14100E'); e(0.28, 0.14, 0.06, 0.07, 0, '#14100E');
    c.fillStyle = '#F2EEE6'; c.beginPath(); c.arc(0, 0.42 * r, 0.24 * r, 0.1, Math.PI - 0.1); c.closePath(); c.fill();
    c.strokeStyle = '#8A5A34'; c.lineWidth = 0.1 * r; c.lineCap = 'round'; c.beginPath(); c.moveTo(0.2 * r, 0.52 * r); c.lineTo(0.66 * r, 0.6 * r); c.stroke(); e(0.72, 0.5, 0.13, 0.15, 0, '#8A5A34');
  } else if (i === 3) { // Curupira: cabelo de fogo
    e(0, 1.05, 0.5, 0.5, 0, '#8E5D3C');
    for (let k = -3; k <= 3; k++) tri([k * 0.22 - 0.2, -0.2, k * 0.3, -1.08 + Math.abs(k) * 0.14, k * 0.22 + 0.2, -0.2], k & 1 ? '#FF8A1F' : '#E2461C');
    e(0, 0.15, 0.66, 0.62, 0, '#C98B5E');
    e(-0.26, 0.08, 0.12, 0.15, 0, '#F2EEE6'); e(0.26, 0.08, 0.12, 0.15, 0, '#F2EEE6'); e(-0.26, 0.1, 0.06, 0.08, 0, '#2E7D4F'); e(0.26, 0.1, 0.06, 0.08, 0, '#2E7D4F');
    c.strokeStyle = '#5B2F1B'; c.lineWidth = 0.08 * r; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0.34 * r, 0.24 * r, 0.25, Math.PI - 0.25); c.stroke();
  } else { // Lobisomem
    e(0, 1.05, 0.55, 0.5, 0, '#444A58');
    tri([-0.74, -0.2, -0.62, -1.05, -0.18, -0.48], '#5E6575'); tri([0.74, -0.2, 0.62, -1.05, 0.18, -0.48], '#5E6575');
    tri([-0.6, -0.34, -0.57, -0.82, -0.32, -0.5], '#D8A7A0'); tri([0.6, -0.34, 0.57, -0.82, 0.32, -0.5], '#D8A7A0');
    e(0, 0.08, 0.7, 0.66, 0, '#5E6575');
    e(0, 0.42, 0.36, 0.3, 0, '#A9AFBD');
    e(-0.3, -0.06, 0.14, 0.11, 0.3, '#F4C542'); e(0.3, -0.06, 0.14, 0.11, -0.3, '#F4C542'); e(-0.3, -0.06, 0.04, 0.09, 0, '#14100E'); e(0.3, -0.06, 0.04, 0.09, 0, '#14100E');
    e(0, 0.28, 0.13, 0.09, 0, '#14100E');
    tri([-0.16, 0.52, -0.1, 0.72, -0.03, 0.52], '#F2EEE6'); tri([0.03, 0.52, 0.1, 0.72, 0.16, 0.52], '#F2EEE6');
  }
}

/* ----- som ----- */
const sfx = {
  flap() { A.voice({ type: 'sine', f1: 260, f2: 470, dur: 0.1, vol: 0.07 }); A.noise({ dur: 0.07, vol: 0.03, ft: 'bandpass', freq: 900 }); },
  point() { A.voice({ type: 'sine', f1: 880, dur: 0.09, vol: 0.09, send: 0.2 }); A.voice({ type: 'sine', f1: 1318.5, dur: 0.16, vol: 0.07, at: 0.06, send: 0.3 }); },
  mile() { [659.25, 880, 1174.7].forEach((f, i) => A.voice({ type: 'sine', f1: f, dur: 0.3, vol: 0.1, at: i * 0.08, send: 0.4 })); },
  hit() { A.voice({ type: 'sine', f1: 150, f2: 40, dur: 0.5, vol: 0.5 }); A.noise({ dur: 0.25, vol: 0.25, ft: 'lowpass', freq: 700 }); },
  land() { A.noise({ dur: 0.18, vol: 0.14, ft: 'lowpass', freq: 380 }); },
};

/* ----- regra (a mesma do jogo original) ----- */
function addP(p) { if (G.parts.length < 140) G.parts.push(p); }
const curSpeed = () => 122 + 168 * (1 - Math.exp(-G.score / 45));
const spacingNow = () => SPACING + clamp((curSpeed() - 122) * 0.8, 0, 100);
function spawnPipe(x) {
  G.pipeIdx++;
  const gy = clamp(G.lastGy + (rnd() * 2 - 1) * 150, GAP / 2 + 40, GT - GAP / 2 - 36); G.lastGy = gy;
  G.pipes.push({ x, gy, seed: (rnd() * 1e6) | 0, passed: false });
}
function resetShip() { G.pipes = []; G.dead = false; G.landed = false; G.deadT = 0; G.mile = null; G.ship = { x: W * 0.5, y: HL * 0.4, vy: 0, rot: 0, flap: 0 }; }
function startGame() {
  G.score = 0; G.pipeIdx = 0; G.pipes = []; G.dead = false; G.landed = false; G.deadT = 0; G.mile = null; G.lastGy = 300 + (rnd() * 80 - 40);
  if (G.ship.y > GT - 60) { G.ship.y = HL * 0.4; G.ship.rot = 0; }
  spawnPipe(W + 60); flap();
}
function flap() { const s = G.ship; s.vy = -FLAP; s.flap = 1; sfx.flap(); for (let i = 0; i < 4; i++) addP({ x: s.x + (rnd() - 0.5) * 22, y: s.y + 10, vx: (rnd() - 0.5) * 40, vy: 60 + rnd() * 60, life: 0.3, max: 0.3, s: 1.4 + rnd() * 1.4, col: ACC }); }
function die(kind) {
  G.dead = true; G.deadT = 0; G.landed = false; G.ship.vy = kind === 'pipe' ? -140 : 0;
  G.shake = 9; G.flash = 0.8; sfx.hit(); vj.haptic([35, 40, 60]);
  for (let i = 0; i < 16; i++) { const a = rnd() * TAU, v = 60 + rnd() * 180; addP({ x: G.ship.x, y: G.ship.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 500, life: 0.6 + rnd() * 0.5, max: 1.1, s: 1.5 + rnd() * 2, col: rnd() < 0.5 ? BONE : ACC }); }
  vj.over(G.score, { delay: 1500, msg: G.score >= 30 ? 'Voo de veterano.' : G.score >= 10 ? 'O disco quase chegou lá.' : 'O disco voltou ao chão.' });
}
const CIRC = [[-14, 2, 7], [0, 2, 8], [14, 2, 7], [0, -8, 7]];
function cr(cx, cy, r, rx, ry, rw, rh) { const nx = clamp(cx, rx, rx + rw), ny = clamp(cy, ry, ry + rh), dx = cx - nx, dy = cy - ny; return dx * dx + dy * dy < r * r; }
function hitsPipe(p) {
  const s = G.ship, l = p.x - PIPE_W / 2, gt = p.gy - GAP / 2, gb = p.gy + GAP / 2;
  if (s.x + 30 < l - 6 || s.x - 30 > l + PIPE_W + 6) return false;
  for (const c of CIRC) {
    const cx = s.x + c[0], cy = s.y + c[1];
    if (cr(cx, cy, c[2], l, -80, PIPE_W, gt + 80) || cr(cx, cy, c[2], l, gb, PIPE_W, HL) || cr(cx, cy, c[2], l - 5, gt - 20, PIPE_W + 10, 20) || cr(cx, cy, c[2], l - 5, gb, PIPE_W + 10, 20)) return true;
  }
  return false;
}
function playStep(dt) {
  const sp = curSpeed(), n = Math.max(1, Math.ceil(dt / 0.008)), sub = dt / n, s = G.ship;
  s.x += (W * 0.3 - s.x) * (1 - Math.exp(-dt * 5));
  for (let i = 0; i < n; i++) {
    s.vy = Math.min(VMAX, s.vy + GRAV * sub); s.y += s.vy * sub;
    if (s.y < 12) { s.y = 12; if (s.vy < 0) s.vy = 0; }
    if (s.y + 11 >= GT) { s.y = GT - 11; die('ground'); return; }
    for (const p of G.pipes) {
      p.x -= sp * sub;
      if (hitsPipe(p)) { die('pipe'); return; }
      if (!p.passed && p.x + PIPE_W / 2 < s.x - 6) {
        p.passed = true; G.score++; vj.setScore(G.score);
        if (G.score % 10 === 0) { G.mile = { t: 0, n: G.score }; sfx.mile(); vj.haptic(16); } else sfx.point();
        if (G.score === 2) vj.hint(null);
      }
    }
  }
  while (G.pipes.length && G.pipes[0].x < -PIPE_W - 20) G.pipes.shift();
  const last = G.pipes[G.pipes.length - 1], spc = spacingNow();
  if (last && last.x + spc <= W + 40) spawnPipe(last.x + spc);
  G.camX += sp * dt;
  s.rot += (clamp(s.vy * 0.0021, -0.6, 1) - s.rot) * (1 - Math.exp(-12 * dt));
  G.tail -= dt; if (G.tail <= 0) { G.tail = 0.06; addP({ x: s.x - 20, y: s.y + 4, vx: -sp * 0.6 - rnd() * 30, vy: (rnd() - 0.5) * 24, life: 0.45, max: 0.45, s: 1 + rnd() * 1.2, col: ACC }); }
}
function deadStep(dt) {
  const s = G.ship; G.deadT += dt;
  s.vy = Math.min(VMAX, s.vy + GRAV * dt); s.y += s.vy * dt; s.rot += (1.3 - s.rot) * (1 - Math.exp(-6 * dt));
  if (s.y + 11 >= GT) { s.y = GT - 11; s.vy = 0; if (!G.landed) { G.landed = true; sfx.land(); for (let i = 0; i < 6; i++) addP({ x: s.x + (rnd() - 0.5) * 30, y: GT - 2, vx: (rnd() - 0.5) * 70, vy: -20 - rnd() * 30, life: 0.6, max: 0.6, s: 2 + rnd() * 2.5, col: '#8E93A8' }); } }
}
function update(dt) {
  G.t += dt; const st = vj.state, s = G.ship;
  for (let i = G.parts.length - 1; i >= 0; i--) { const p = G.parts[i]; p.life -= dt; if (p.life <= 0) { G.parts.splice(i, 1); continue; } if (p.g) p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  G.shake *= Math.exp(-9 * dt); G.flash = Math.max(0, G.flash - dt * 3.2);
  if (s.flap > 0) s.flap = Math.max(0, s.flap - dt * 3);
  if (G.mile) { G.mile.t += dt; if (G.mile.t > 1.4) G.mile = null; }
  G.beam += ((st === 'start' ? 1 : 0) - G.beam) * (1 - Math.exp(-dt * 7));
  if (st === 'start') { G.camX += 30 * dt; s.x += (W * 0.5 - s.x) * (1 - Math.exp(-dt * 4)); s.y = HL * 0.4 + Math.sin(G.t * 2.2) * 5; s.rot = Math.sin(G.t * 1.6) * 0.05; s.vy = 0; }
  else if (st === 'play' && !G.dead) playStep(dt);
  else if (G.dead) deadStep(dt);
}

/* ----- desenho ----- */
function ridge(col, base, amp, k, off, trees) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, HL);
  for (let x = 0; x <= W + 12; x += 12) { const u = x + off; ctx.lineTo(x, base - (Math.sin(u * 0.011 * k) * amp + Math.sin(u * 0.027 * k + 1.7) * amp * 0.45 + amp)); }
  ctx.lineTo(W + 12, HL); ctx.closePath(); ctx.fill();
  if (!trees) return;
  const step = 46, k0 = Math.floor(off / step);
  for (let i = k0 - 1; i < k0 + W / step + 2; i++) {
    const h = hash(i * 613 + 7); if (h % 3 === 0) continue;
    const u = i * step + (h % 20), x = u - off, y = base - (Math.sin(u * 0.011 * k) * amp + Math.sin(u * 0.027 * k + 1.7) * amp * 0.45 + amp) + 3, th = 14 + (h >>> 5) % 14;
    ctx.beginPath(); ctx.moveTo(x - th * 0.3, y); ctx.lineTo(x, y - th); ctx.lineTo(x + th * 0.3, y); ctx.closePath(); ctx.fill();
  }
}
function drawBack() {
  const g = ctx.createLinearGradient(0, 0, 0, GT); g.addColorStop(0, '#090D1C'); g.addColorStop(1, '#1D1E3F'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, HL);
  ctx.fillStyle = BONE;
  for (const s of STARS) { ctx.globalAlpha = 0.3 + 0.45 * (0.5 + 0.5 * Math.sin(G.t * 1.2 + s.ph)); const x = ((s.x * (W + 20) - G.camX * 0.012) % (W + 20) + W + 20) % (W + 20) - 10; ctx.beginPath(); ctx.arc(x, s.y * HL, s.r, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;
  const mx = W * 0.78, my = HL * 0.2, rg = ctx.createRadialGradient(mx, my, 12, mx, my, 90); rg.addColorStop(0, 'rgba(242,238,230,.14)'); rg.addColorStop(1, 'rgba(242,238,230,0)');
  ctx.fillStyle = rg; ctx.fillRect(mx - 90, my - 90, 180, 180); ctx.fillStyle = '#EDE7DA'; ctx.beginPath(); ctx.arc(mx, my, 20, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(160,150,140,.35)'; ctx.beginPath(); ctx.arc(mx - 6, my - 4, 4, 0, TAU); ctx.arc(mx + 7, my + 6, 3, 0, TAU); ctx.fill();
  ridge('#171A36', GT - 6, 34, 1, G.camX * 0.08, false);
  ridge('#11142B', GT + 14, 20, 1.6, G.camX * 0.2, true);
}
function drawPillar(p) {
  const l = p.x - PIPE_W / 2, gt = p.gy - GAP / 2, gb = p.gy + GAP / 2;
  if (l > W + 10 || l + PIPE_W < -10) return;
  const body = (y, h) => {
    ctx.fillStyle = '#1B2140'; ctx.fillRect(l, y, PIPE_W, h);
    ctx.fillStyle = '#262E57'; ctx.fillRect(l, y, 5, h);
    ctx.fillStyle = '#141931'; ctx.fillRect(l + PIPE_W - 9, y, 9, h);
    ctx.fillStyle = 'rgba(8,10,22,.35)';
    for (let k = 0; k < 9; k++) { const hh = hash(p.seed + k * 71), yy = y + (hh % 1000) / 1000 * h; ctx.fillRect(l + 6 + (hh >>> 10) % 20, yy, 10 + (hh >>> 16) % 22, 1.2); }
  };
  body(-10, gt - 20 + 10); body(gb + 20, GT - gb - 20 + 30);
  const cap = y => { rr(ctx, l - 5, y, PIPE_W + 10, 20, 6); ctx.fillStyle = '#2A3362'; ctx.fill(); ctx.fillStyle = 'rgba(242,238,230,.14)'; ctx.fillRect(l - 1, y + 2, PIPE_W + 2, 1.2); ctx.fillStyle = '#1A2043'; ctx.fillRect(l - 1, y + 15, PIPE_W + 2, 3); };
  cap(gt - 20); cap(gb);
}
function drawGround() {
  ctx.fillStyle = '#0A0C18'; ctx.fillRect(0, GT, W, GROUND_H + 4);
  ctx.fillStyle = 'rgba(242,238,230,.16)'; ctx.fillRect(0, GT, W, 1);
  ctx.fillStyle = 'rgba(242,238,230,.07)';
  const off = G.camX % 38;
  for (let x = -off; x < W; x += 38) ctx.fillRect(x, GT + 14, 16, 1.5);
  for (let x = -((G.camX * 1.15) % 61); x < W; x += 61) ctx.fillRect(x, GT + 40, 26, 1.5);
}
function drawCow(x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = BONE; rr(ctx, -13, -7, 24, 13, 5); ctx.fill();
  ctx.fillRect(-11, 4, 3, 8); ctx.fillRect(-5, 4, 3, 7); ctx.fillRect(3, 4, 3, 8); ctx.fillRect(8, 4, 3, 7);
  rr(ctx, 9, -11, 10, 9, 3.5); ctx.fill();
  ctx.fillStyle = '#1B1D2A'; ctx.beginPath(); ctx.ellipse(-5, -3, 5, 3.5, 0.3, 0, TAU); ctx.ellipse(4, 1, 3.4, 2.6, 0, 0, TAU); ctx.fill();
  ctx.fillRect(15, -8, 1.6, 1.6); ctx.fillStyle = '#E3A79A'; rr(ctx, 15, -5, 5, 3.5, 1.5); ctx.fill();
  ctx.restore();
}
function drawShip() {
  const s = G.ship;
  if (G.beam > 0.02) { // feixe da tela inicial, com a vaca subindo
    const top = s.y + 8, a = G.beam * (0.75 + 0.25 * Math.sin(G.t * 3));
    const g = ctx.createLinearGradient(0, top, 0, GT); g.addColorStop(0, 'rgba(185,245,140,' + (0.34 * a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(185,245,140,' + (0.04 * a).toFixed(3) + ')');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(s.x - 12, top); ctx.lineTo(s.x + 12, top); ctx.lineTo(s.x + 58, GT); ctx.lineTo(s.x - 58, GT); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(185,245,140,' + (0.2 * a).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(s.x, GT + 1, 58, 6, 0, 0, TAU); ctx.fill();
    const k = (G.t * 0.11) % 1, cy = GT - 20 - easeOut(k) * (GT - top - 70);
    ctx.globalAlpha = G.beam * (k > 0.86 ? (1 - k) / 0.14 : Math.min(1, k * 8)); drawCow(s.x - 2, cy, 1.15 - k * 0.3, Math.sin(G.t * 1.7) * 0.3); ctx.globalAlpha = 1;
  }
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
  const f = s.flap;
  if (f > 0) { ctx.fillStyle = 'rgba(185,245,140,' + (0.5 * f).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(0, 13 + (1 - f) * 10, 16 + (1 - f) * 8, 4, 0, 0, TAU); ctx.fill(); }
  // cúpula com o piloto
  ctx.save(); ctx.beginPath(); ctx.arc(0, -1, 13, Math.PI, 0); ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(150,215,205,.2)'; ctx.fillRect(-14, -15, 28, 15);
  ctx.translate(0, -5.5); drawPilot(ctx, pilotIdx, 7.6); ctx.restore();
  ctx.strokeStyle = 'rgba(242,238,230,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, -1, 13, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -1, 10, Math.PI * 1.15, Math.PI * 1.4); ctx.stroke();
  // disco
  const dg = ctx.createLinearGradient(0, -4, 0, 10); dg.addColorStop(0, '#E4E6EE'); dg.addColorStop(0.5, '#A8AEC2'); dg.addColorStop(1, '#5E6480');
  ctx.fillStyle = dg; ctx.beginPath(); ctx.ellipse(0, 3, 25, 7.5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(0, 0.6, 21, 2.2, 0, Math.PI, TAU); ctx.fill();
  for (let i = -2; i <= 2; i++) { const on = ((i + 2 + Math.floor(G.t * 5)) % 3) === 0; ctx.fillStyle = on ? ACC : 'rgba(20,24,44,.6)'; ctx.beginPath(); ctx.arc(i * 9, 5.2 - Math.abs(i) * 0.7, 1.7, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function draw(c) {
  ctx = c; ctx.scale(scale, scale);
  ctx.save(); if (G.shake > 0.3) ctx.translate((rnd() - 0.5) * G.shake, (rnd() - 0.5) * G.shake);
  drawBack();
  for (const p of G.pipes) drawPillar(p);
  drawGround();
  for (const p of G.parts) { ctx.globalAlpha = clamp(p.life / p.max, 0, 1); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;
  drawShip();
  if (G.mile) {
    const k = G.mile.t / 1.4, s = G.ship; ctx.globalAlpha = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
    ctx.strokeStyle = ACC; ctx.lineWidth = 1.5 * (1 - k) + 0.3; ctx.beginPath(); ctx.arc(s.x, s.y, 26 + easeOut(k) * 40, 0, TAU); ctx.stroke();
    ctx.font = '500 13px ' + FONT; ctx.textAlign = 'center'; try { ctx.letterSpacing = '2px'; } catch (e) {}
    ctx.fillStyle = ACC; ctx.fillText(G.mile.n + ' VÃOS', s.x + 8, s.y - 34 - easeOut(k) * 16); try { ctx.letterSpacing = '0px'; } catch (e) {}
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  if (G.flash > 0) { ctx.fillStyle = 'rgba(242,238,230,' + (G.flash * 0.35).toFixed(3) + ')'; ctx.fillRect(0, 0, W, HL); }
}
function resize(w, h) { scale = h / HL; W = w / scale; }

vj = VJ.create({
  title: 'Abdução', tagline: 'Um toque dá impulso ao disco. Passe pelos vãos sem encostar na pedra.', accent: ACC, unit: ['vão', 'vãos'],
  rank: { url: 'https://script.google.com/macros/s/AKfycbwXY6gvJncRIiYlsgszN8psqeo8umm5JoTmxw02-0ntXYEYvadANJ5KDtruppyebdwn/exec', prefix: 'vdl_', uidKey: 'vdl_uid' },
  resize, update, draw,
  onStart() { startGame(); if (vj.rank.best === 0) vj.hint(matchMedia('(pointer:coarse)').matches ? 'Toque para subir' : 'Clique ou aperte espaço para subir'); },
  onHome() { resetShip(); },
});
A = vj.audio;
resize(vj.w, vj.h); resetShip();

/* ----- escolha do piloto na tela inicial ----- */
(() => {
  const box = vj.extra; box.className += ' ab-pick';
  box.innerHTML = '<div class="ab-name"></div><div class="ab-row" role="radiogroup" aria-label="Piloto"></div>';
  const row = box.querySelector('.ab-row'), name = box.querySelector('.ab-name'), btns = [];
  const sync = () => { name.textContent = 'Piloto · ' + PILOTS[pilotIdx]; btns.forEach((b, i) => { b.setAttribute('aria-checked', i === pilotIdx ? 'true' : 'false'); }); };
  PILOTS.forEach((p, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', p);
    const cv = document.createElement('canvas'), d = Math.min(window.devicePixelRatio || 1, 3); cv.width = cv.height = Math.round(48 * d);
    const c = cv.getContext('2d'); c.scale(d, d); c.translate(24, 24);
    c.save(); c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.clip(); c.fillStyle = '#1A1E3A'; c.fillRect(-24, -24, 48, 48); c.translate(0, 2); drawPilot(c, i, 15); c.restore();
    b.appendChild(cv); row.appendChild(b); btns.push(b);
    b.addEventListener('click', e => { e.stopPropagation(); pilotIdx = i; try { localStorage.setItem('vdl_pilot', String(i)); } catch (x) {} A.init(); A.ui(); sync(); });
  });
  sync();
})();

/* ----- entrada ----- */
vj.canvas.addEventListener('pointerdown', e => { e.preventDefault(); if (vj.state === 'play' && !G.dead) flap(); });
document.addEventListener('keydown', e => {
  if (vj.sheet || vj.state !== 'play' || G.dead) return; const k = e.key;
  if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W' || k === 'Enter') { e.preventDefault(); if (!e.repeat) flap(); }
});
if (/[?&]demo/.test(location.search)) window.__dbg = () => ({ state: vj.state, score: G.score, ship: G.ship, pipes: G.pipes.map(p => ({ x: p.x, gy: p.gy })), dead: G.dead, W, scale, pilot: pilotIdx });
})();
