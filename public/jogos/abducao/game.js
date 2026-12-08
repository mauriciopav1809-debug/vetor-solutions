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
const G = { t: 0, score: 0, camX: 0, pipes: [], lastGy: 320, ship: { x: 90, y: 300, vy: 0, rot: 0, flap: 0 }, parts: [], shake: 0, flash: 0, dead: false, deadT: 0, landed: false, tail: 0, pipeIdx: 0, mile: null, beam: 1, hero: 1.7 };
const STARS = []; for (let i = 0; i < 56; i++) STARS.push({ x: rnd(), y: rnd(), r: i % 8 === 0 ? 1.25 : 0.45 + rnd() * 0.5, a: i % 8 === 0 ? 0.95 : 0.3 + rnd() * 0.45, tw: i % 4 === 0, ph: rnd() * 6.28 });

/* ----- pilotos: figuras do folclore e da ufologia brasileira, em desenho próprio ----- */
const PILOTS = ['ET de Varginha', 'Chupa-cabra', 'Saci', 'Curupira', 'Lobisomem'];
let pilotIdx = 0;
try { const v = parseInt(localStorage.getItem('vdl_pilot'), 10); if (v >= 0 && v < PILOTS.length) pilotIdx = v; } catch (e) {}
function drawPilot(c, i, r) { // busto dentro de um círculo de raio r, centrado na origem
  const e = (x, y, rx, ry, rot, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x * r, y * r, rx * r, ry * r, rot || 0, 0, TAU); c.fill(); };
  const tri = (pts, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(pts[0] * r, pts[1] * r); c.lineTo(pts[2] * r, pts[3] * r); c.lineTo(pts[4] * r, pts[5] * r); c.closePath(); c.fill(); };
  if (i === 0) { // ET de Varginha: pele marrom, três saliências na cabeça, olhos vermelhos
    e(0, 1.05, 0.5, 0.5, 0, '#5E3826');
    e(-0.46, -0.44, 0.24, 0.2, -0.3, '#7B4C33'); e(0, -0.54, 0.26, 0.2, 0, '#7B4C33'); e(0.46, -0.44, 0.24, 0.2, 0.3, '#7B4C33');
    c.fillStyle = '#8A583C'; c.beginPath(); c.moveTo(-0.9 * r, -0.12 * r); c.bezierCurveTo(-0.9 * r, -0.62 * r, 0.9 * r, -0.62 * r, 0.9 * r, -0.12 * r); c.bezierCurveTo(0.88 * r, 0.3 * r, 0.3 * r, 0.76 * r, 0, 0.78 * r); c.bezierCurveTo(-0.3 * r, 0.76 * r, -0.88 * r, 0.3 * r, -0.9 * r, -0.12 * r); c.fill();
    e(-0.4, 0.02, 0.27, 0.19, 0.5, '#C8201F'); e(0.4, 0.02, 0.27, 0.19, -0.5, '#C8201F');
    e(-0.45, -0.04, 0.07, 0.05, 0.5, '#FF9B8F'); e(0.35, -0.04, 0.07, 0.05, -0.5, '#FF9B8F');
    e(0, 0.52, 0.09, 0.025, 0, '#4A2A1C');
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
    c.strokeStyle = '#3A2218'; c.lineWidth = 0.08 * r; c.lineCap = 'round'; c.beginPath(); c.arc(-0.02 * r, 0.3 * r, 0.22 * r, 0.35, Math.PI - 0.55); c.stroke();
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
function resetShip() { G.pipes = []; G.dead = false; G.landed = false; G.deadT = 0; G.mile = null; G.ship = { x: W * 0.5, y: heroY, vy: 0, rot: 0, flap: 0 }; }
function startGame() {
  G.score = 0; G.pipeIdx = 0; G.pipes = []; G.dead = false; G.landed = false; G.deadT = 0; G.mile = null; G.lastGy = 300 + (rnd() * 80 - 40);
  if (G.ship.y > GT - 60) { G.ship.y = HL * 0.4; G.ship.rot = 0; }
  spawnPipe(W + 60); flap();
}
function flap() { const s = G.ship; s.vy = -FLAP; s.flap = 1; sfx.flap(); for (let i = 0; i < 4; i++) addP({ x: s.x + (rnd() - 0.5) * 22, y: s.y + 10, vx: (rnd() - 0.5) * 40, vy: 60 + rnd() * 60, life: 0.3, max: 0.3, s: 1.4 + rnd() * 1.4, col: ACC }); }
function die(kind) {
  G.dead = true; G.deadT = 0; G.landed = false; G.ship.vy = kind === 'pipe' ? -140 : 0;
  G.shake = 5; G.flash = 0.35; sfx.hit(); vj.haptic([35, 40, 60]);
  for (let i = 0; i < 16; i++) { const a = rnd() * TAU, v = 60 + rnd() * 180; addP({ x: G.ship.x, y: G.ship.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 500, life: 0.6 + rnd() * 0.5, max: 1.1, s: 1.5 + rnd() * 2, col: rnd() < 0.5 ? BONE : ACC }); }
  vj.over(G.score, { delay: 900, msg: G.score >= 30 ? 'Voo de veterano.' : G.score >= 10 ? 'O disco quase chegou lá.' : 'O disco voltou ao chão.' });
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
  G.hero += ((st === 'start' ? 1.7 : 1) - G.hero) * (1 - Math.exp(-dt * 8));
  if (st === 'start') { G.camX += 30 * dt; s.x += (W * 0.5 - s.x) * (1 - Math.exp(-dt * 4)); s.y = heroY + Math.sin(G.t * 2.2) * 5; s.rot = Math.sin(G.t * 1.6) * 0.05; s.vy = 0; }
  else if (st === 'play' && !G.dead) playStep(dt);
  else if (G.dead) deadStep(dt);
}

/* ----- desenho ----- */
const ridgeY = (u, base, amp, k) => base - (Math.sin(u * 0.011 * k) * amp + Math.sin(u * 0.027 * k + 1.7) * amp * 0.45 + amp);
function ridge(col, base, amp, k, off, trees) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, HL);
  for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, ridgeY(x + off, base, amp, k));
  ctx.lineTo(W + 8, HL); ctx.closePath(); ctx.fill();
  if (!trees) return;
  const step = 34, k0 = Math.floor(off / step);
  for (let i = k0 - 1; i < k0 + W / step + 2; i++) {
    const h = hash(i * 613 + 7); if (h % 4 === 0) continue;
    const u = i * step + (h % 18), x = u - off, y = ridgeY(u, base, amp, k) + 3, th = 13 + (h >>> 5) % 15;
    ctx.beginPath(); ctx.moveTo(x - th * 0.3, y); ctx.lineTo(x - th * 0.12, y - th * 0.5); ctx.lineTo(x - th * 0.2, y - th * 0.5); ctx.lineTo(x, y - th); ctx.lineTo(x + th * 0.2, y - th * 0.5); ctx.lineTo(x + th * 0.12, y - th * 0.5); ctx.lineTo(x + th * 0.3, y); ctx.closePath(); ctx.fill();
  }
}
function drawBack() {
  let g = ctx.createLinearGradient(0, 0, 0, GT); g.addColorStop(0, '#060917'); g.addColorStop(0.55, '#101636'); g.addColorStop(1, '#1D3147'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, HL);
  // véu esverdeado no alto, como uma aurora discreta
  for (let k = 0; k < 2; k++) {
    ctx.save(); ctx.translate(W * (0.3 + k * 0.5) + Math.sin(G.t * 0.13 + k * 2) * 30, HL * (0.16 + k * 0.1)); ctx.rotate(-0.28 + k * 0.2); ctx.scale(1, 0.2);
    g = ctx.createRadialGradient(0, 0, 0, 0, 0, W * 0.75); g.addColorStop(0, 'rgba(120,230,170,' + (0.1 - k * 0.03) + ')'); g.addColorStop(1, 'rgba(120,230,170,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, W * 0.75, 0, TAU); ctx.fill(); ctx.restore();
  }
  ctx.fillStyle = BONE;
  for (const s of STARS) {
    const a = s.a * (1 - s.y * 0.9) * (s.tw ? 0.6 + 0.4 * Math.sin(G.t * 1.2 + s.ph) : 1), x = ((s.x * (W + 20) - G.camX * 0.012) % (W + 20) + W + 20) % (W + 20) - 10;
    ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, s.y * GT * 0.86, s.r, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // lua
  const mx = W * (0.82 + 0.02 * G.beam), my = HL * (0.3 + 0.1 * G.beam);
  g = ctx.createRadialGradient(mx, my, 14, mx, my, 130); g.addColorStop(0, 'rgba(226,236,255,.17)'); g.addColorStop(0.4, 'rgba(226,236,255,.05)'); g.addColorStop(1, 'rgba(226,236,255,0)');
  ctx.fillStyle = g; ctx.fillRect(mx - 130, my - 130, 260, 260);
  g = ctx.createRadialGradient(mx - 6, my - 6, 2, mx, my, 21); g.addColorStop(0, '#FBF8F0'); g.addColorStop(1, '#DDD9CF');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx, my, 21, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(120,125,145,.2)'; for (const q of [[-7, -4, 5], [7, 7, 3.4], [5, -9, 2]]) { ctx.beginPath(); ctx.arc(mx + q[0], my + q[1], q[2], 0, TAU); ctx.fill(); }
  // três serras; na mais distante, as luzes da cidade
  ridge('#1B2A4A', GT - 22, 40, 0.8, G.camX * 0.05, false);
  const o1 = G.camX * 0.05;
  for (let i = Math.floor(o1 / 26) - 1; i < Math.floor(o1 / 26) + W / 26 + 2; i++) {
    const h = hash(i * 409 + 3); if (h % 5 > 1) continue;
    const u = i * 26 + h % 20, y = ridgeY(u, GT - 22, 40, 0.8) + 5 + (h >>> 8) % 12;
    ctx.fillStyle = 'rgba(255,206,150,' + (0.35 + 0.3 * Math.sin(G.t * 1.3 + i)).toFixed(3) + ')'; ctx.fillRect(u - o1, y, 1.4, 1.4);
  }
  g = ctx.createLinearGradient(0, GT - 120, 0, GT); g.addColorStop(0, 'rgba(40,70,90,0)'); g.addColorStop(1, 'rgba(40,70,90,.35)'); ctx.fillStyle = g; ctx.fillRect(0, GT - 120, W, 120);
  ridge('#141C36', GT - 4, 30, 1.15, G.camX * 0.11, false);
  ridge('#0D1226', GT + 16, 20, 1.6, G.camX * 0.22, true);
}
/* pilar de pedra empilhada (quartzito): fiadas irregulares, lajes soltas na ponta e a borda do vão marcada em verde */
const STONE = ['#323D6E', '#2B3562', '#3A4578', '#2F3A69'];
function drawPillar(p) {
  const l = p.x - PIPE_W / 2, gt = p.gy - GAP / 2, gb = p.gy + GAP / 2;
  if (l > W + 10 || l + PIPE_W < -10) return;
  const body = (y0, y1, from, dir) => {
    if (y1 <= y0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(l, y0, PIPE_W, y1 - y0); ctx.clip();
    ctx.fillStyle = '#2E3868'; ctx.fillRect(l, y0, PIPE_W, y1 - y0);
    let y = from;
    for (let k = 0; k < 90 && y > y0 - 20 && y < y1 + 20; k++) {
      const h = hash(p.seed + k * 71 + (dir > 0 ? 9000 : 0)), th = 9 + h % 9, yy = dir > 0 ? y : y - th;
      ctx.fillStyle = STONE[(h >>> 6) % 4]; ctx.fillRect(l, yy, PIPE_W, th - 1);
      ctx.fillStyle = 'rgba(200,215,255,.08)'; ctx.fillRect(l, yy, PIPE_W, 1);
      ctx.fillStyle = 'rgba(8,10,24,.35)'; ctx.fillRect(l + 8 + (h >>> 10) % (PIPE_W - 16), yy, 1.2, th - 1);
      y += dir * th;
    }
    const sg = ctx.createLinearGradient(l, 0, l + PIPE_W, 0); sg.addColorStop(0, 'rgba(200,215,255,.2)'); sg.addColorStop(0.035, 'rgba(6,8,20,.42)'); sg.addColorStop(0.5, 'rgba(6,8,20,.08)'); sg.addColorStop(0.88, 'rgba(6,8,20,0)'); sg.addColorStop(1, 'rgba(200,215,255,.24)');
    ctx.fillStyle = sg; ctx.fillRect(l, y0, PIPE_W, y1 - y0);
    if (y0 < 150) { const tg = ctx.createLinearGradient(0, 0, 0, 150); tg.addColorStop(0, 'rgba(6,9,23,.7)'); tg.addColorStop(1, 'rgba(6,9,23,0)'); ctx.fillStyle = tg; ctx.fillRect(l, y0, PIPE_W, 150 - y0); }
    ctx.restore();
  };
  body(-10, gt - 20, gt - 20, -1); body(gb + 20, GT + 30, gb + 20, 1);
  // três lajes de larguras diferentes fecham a ponta (a caixa de colisão continua a mesma, de 68 × 20)
  const slabs = (y, dir) => {
    const hs = [7, 7, 6], ws = [62, 68, 56], sh = [-1, 0, 3]; let yy = dir > 0 ? y + 20 : y;
    for (let k = 0; k < 3; k++) {
      const top = dir > 0 ? yy - hs[k] : yy, x = p.x - ws[k] / 2 + sh[k] * ((p.seed & 1) ? 1 : -1);
      const cg = ctx.createLinearGradient(x, 0, x + ws[k], 0); cg.addColorStop(0, '#2C3665'); cg.addColorStop(0.7, '#414D84'); cg.addColorStop(1, '#55629C');
      rr(ctx, x, top, ws[k], hs[k] - 0.8, 1.5); ctx.fillStyle = cg; ctx.fill();
      ctx.fillStyle = 'rgba(210,222,255,.16)'; ctx.fillRect(x + 1.5, top, ws[k] - 3, 0.9);
      yy += dir > 0 ? -hs[k] : hs[k];
    }
    const edge = dir > 0 ? y + 0.6 : y + 19.4, ex = p.x - 28 + 3 * ((p.seed & 1) ? 1 : -1);
    const hg = ctx.createLinearGradient(0, edge - 6, 0, edge + 6); hg.addColorStop(0, 'rgba(185,245,140,0)'); hg.addColorStop(0.5, 'rgba(185,245,140,.26)'); hg.addColorStop(1, 'rgba(185,245,140,0)'); ctx.fillStyle = hg; ctx.fillRect(ex + 2, edge - 6, 52, 12);
    ctx.fillStyle = 'rgba(205,250,170,.9)'; rr(ctx, ex, edge - 0.9, 56, 1.8, 0.9); ctx.fill();
  };
  slabs(gt - 20, -1); slabs(gb, 1);
}
function drawGround() {
  const g = ctx.createLinearGradient(0, GT, 0, HL); g.addColorStop(0, '#1A2A3C'); g.addColorStop(0.35, '#111A2A'); g.addColorStop(1, '#0A0D18'); ctx.fillStyle = g; ctx.fillRect(0, GT, W, GROUND_H + 4);
  // pasto: tufos na beira e vacas ao longe passando
  ctx.fillStyle = '#1A2A3C';
  for (let i = Math.floor(G.camX / 9) - 1, n = i + W / 9 + 3; i < n; i++) { const h = hash(i * 97 + 1), x = i * 9 - G.camX, th = 2 + h % 4; ctx.beginPath(); ctx.moveTo(x, GT + 1); ctx.lineTo(x + 2 + (h >>> 4) % 3, GT - th); ctx.lineTo(x + 5, GT + 1); ctx.closePath(); ctx.fill(); }
  const lg = ctx.createLinearGradient(0, GT, 0, GT + 16); lg.addColorStop(0, 'rgba(205,250,170,.14)'); lg.addColorStop(1, 'rgba(205,250,170,0)'); ctx.fillStyle = lg; ctx.fillRect(0, GT, W, 16);
  const cs = 300, i0 = Math.floor(G.camX / cs);
  for (let i = i0 - 1; i <= i0 + Math.ceil(W / cs) + 1; i++) { const h = hash(i * 331 + 17); if (h % 3 === 0) continue; drawCow(i * cs + h % 160 - G.camX, GT - 8, 0.72, 0, (h >>> 9) & 1 ? -1 : 1, '#8E93A6'); }
  ctx.fillStyle = 'rgba(242,238,230,.06)';
  for (let x = -((G.camX * 1.1) % 47); x < W; x += 47) ctx.fillRect(x, GT + 20, 18, 1.4);
  for (let x = -((G.camX * 1.3) % 71); x < W; x += 71) ctx.fillRect(x, GT + 46, 30, 1.6);
  // na tela inicial o rodapé escurece para os controles ficarem limpos
  if (G.beam > 0.02) { const fg = ctx.createLinearGradient(0, HL - 210, 0, HL - 40); fg.addColorStop(0, 'rgba(6,9,23,0)'); fg.addColorStop(1, 'rgba(6,9,23,' + (0.8 * G.beam).toFixed(3) + ')'); ctx.fillStyle = fg; ctx.fillRect(0, HL - 210, W, 210); }
}
/* vaca: o corpo inteiro num só preenchimento, para não aparecer emenda quando ela está translúcida */
function drawCow(x, y, s, rot, flip, col) {
  const box = (bx, by, w, h, r) => { ctx.moveTo(bx + r, by); ctx.arcTo(bx + w, by, bx + w, by + h, r); ctx.arcTo(bx + w, by + h, bx, by + h, r); ctx.arcTo(bx, by + h, bx, by, r); ctx.arcTo(bx, by, bx + w, by, r); ctx.closePath(); };
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (flip || 1), s);
  ctx.fillStyle = col || BONE; ctx.beginPath();
  box(-13, -7, 24, 13, 5.5); box(-11, 3, 3, 9, 1.2); box(-5.5, 3, 3, 8, 1.2); box(3, 3, 3, 9, 1.2); box(8, 3, 3, 8, 1.2); box(9, -12, 10.5, 9.5, 3.8);
  ctx.moveTo(10, -11); ctx.lineTo(8, -14.5); ctx.lineTo(12, -12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1B1D2A';
  ctx.beginPath(); ctx.ellipse(-5, -3, 5, 3.5, 0.3, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(4, 1, 3.4, 2.6, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(15.6, -8, 0.9, 0, TAU); ctx.fill();
  if (!col) { ctx.fillStyle = '#E8AFA2'; ctx.beginPath(); box(15, -5.5, 5.2, 3.8, 1.7); ctx.fill(); }
  ctx.restore();
}
function drawBeam() {
  const s = G.ship, hk = G.hero, top = s.y + 9 * hk, end = Math.max(top + 90, beamEnd), a = G.beam * (0.8 + 0.2 * Math.sin(G.t * 3)), wt = 13 * hk, wb = 62;
  const cone = (k, al) => {
    const g = ctx.createLinearGradient(0, top, 0, end); g.addColorStop(0, 'rgba(195,250,150,' + (al * a).toFixed(3) + ')'); g.addColorStop(0.7, 'rgba(185,245,140,' + (al * 0.3 * a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(185,245,140,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(s.x - wt * k, top); ctx.lineTo(s.x + wt * k, top); ctx.lineTo(s.x + wb * k, end); ctx.lineTo(s.x - wb * k, end); ctx.closePath(); ctx.fill();
  };
  cone(1, 0.3); cone(0.55, 0.22);
  for (let k = 0; k < 9; k++) { const h = hash(k * 191 + 3), u = ((h % 1000) / 1000 + G.t * (0.1 + (h >>> 12) % 10 * 0.012)) % 1, y = end - 20 - u * (end - top - 30), hw = (wt + (wb - wt) * (y - top) / (end - top)) * 0.8; ctx.globalAlpha = G.beam * Math.sin(u * Math.PI) * 0.7; ctx.fillStyle = '#E6FFD0'; ctx.fillRect(s.x + (((h >>> 8) % 200) / 100 - 1) * hw, y, 1.2, 4 + (h >>> 4) % 5); }
  const k = (G.t * 0.1) % 1, cy = end - 34 - easeOut(k) * (end - top - 84);
  ctx.globalAlpha = G.beam * (k > 0.84 ? (1 - k) / 0.16 : Math.min(1, k * 7)); drawCow(s.x - 2, cy, 1.3 - k * 0.45, Math.sin(G.t * 1.5) * 0.32, 1); ctx.globalAlpha = 1;
}
function drawShip() {
  const s = G.ship, f = s.flap;
  if (G.beam > 0.02) drawBeam();
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot); ctx.scale(G.hero, G.hero);
  // luz de baixo
  ctx.save(); ctx.translate(0, 11 + (1 - f) * 2); ctx.scale(1, 0.3);
  let g = ctx.createRadialGradient(0, 0, 0, 0, 0, 24 + f * 8); g.addColorStop(0, 'rgba(195,250,150,' + (0.5 + 0.4 * f).toFixed(3) + ')'); g.addColorStop(1, 'rgba(185,245,140,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 32, 0, TAU); ctx.fill(); ctx.restore();
  // cúpula com o piloto
  ctx.save(); ctx.beginPath(); ctx.arc(0, -1, 13, Math.PI, 0); ctx.closePath(); ctx.clip();
  g = ctx.createLinearGradient(0, -14, 0, 0); g.addColorStop(0, 'rgba(170,230,225,.32)'); g.addColorStop(1, 'rgba(120,190,200,.12)'); ctx.fillStyle = g; ctx.fillRect(-14, -15, 28, 15);
  ctx.translate(0, -5.5); drawPilot(ctx, pilotIdx, 7.6); ctx.restore();
  ctx.strokeStyle = 'rgba(242,238,230,.6)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(0, -1, 13, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -1, 10.2, Math.PI * 1.14, Math.PI * 1.38); ctx.stroke();
  // casco
  ctx.fillStyle = '#3A4060'; ctx.beginPath(); ctx.ellipse(0, 6.5, 14, 5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(195,250,150,.75)'; ctx.beginPath(); ctx.ellipse(0, 9, 8, 2, 0, 0, TAU); ctx.fill();
  g = ctx.createLinearGradient(0, -5, 0, 10.5); g.addColorStop(0, '#F1F2F6'); g.addColorStop(0.45, '#B4BACD'); g.addColorStop(1, '#565C7A');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 3, 26, 7.4, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(0, 0.4, 21.5, 2.1, 0, Math.PI, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(30,34,60,.4)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.ellipse(0, 3, 26, 7.4, 0, 0.15, Math.PI - 0.15); ctx.stroke();
  for (let i = -2; i <= 2; i++) { const on = ((i + 2 + Math.floor(G.t * 5)) % 3) === 0, lx = i * 9.4, ly = 5.4 - Math.abs(i) * 0.75; if (on) { ctx.fillStyle = 'rgba(185,245,140,.35)'; ctx.beginPath(); ctx.arc(lx, ly, 3.4, 0, TAU); ctx.fill(); } ctx.fillStyle = on ? '#D4FFB0' : 'rgba(24,28,50,.65)'; ctx.beginPath(); ctx.arc(lx, ly, 1.6, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function draw(c) {
  ctx = c; ctx.scale(scale, scale);
  ctx.save(); if (G.shake > 0.2 && !vj.calm) ctx.translate(Math.sin(G.t * 40) * G.shake * 0.6, Math.cos(G.t * 33) * G.shake * 0.4);
  drawBack();
  for (const p of G.pipes) drawPillar(p);
  drawGround();
  for (const p of G.parts) { const a = clamp(p.life / p.max, 0, 1); ctx.globalAlpha = a; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (0.4 + 0.6 * a), 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;
  drawShip();
  if (G.mile) {
    const k = G.mile.t / 1.4, s = G.ship; ctx.globalAlpha = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
    ctx.strokeStyle = ACC; ctx.lineWidth = 1.5 * (1 - k) + 0.3; ctx.beginPath(); ctx.arc(s.x, s.y, 26 + easeOut(k) * 40, 0, TAU); ctx.stroke();
    ctx.font = '600 12px ' + FONT; ctx.textAlign = 'center'; try { ctx.letterSpacing = '2.5px'; } catch (e) {}
    ctx.fillStyle = ACC; ctx.fillText(G.mile.n + ' VÃOS', s.x + 8, s.y - 34 - easeOut(k) * 16); try { ctx.letterSpacing = '0px'; } catch (e) {}
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  if (G.flash > 0 && !vj.calm) { ctx.fillStyle = 'rgba(242,238,230,' + (G.flash * 0.35).toFixed(3) + ')'; ctx.fillRect(0, 0, W, HL); }
}
/* na tela inicial o disco fica entre o texto e o seletor de piloto, e o feixe morre antes do seletor */
let heroY = HL * 0.36, beamEnd = HL * 0.62;
function resize(w, h) {
  scale = h / HL; W = w / scale;
  if (vj && vj.free) { const a = vj.free.top / scale, b = vj.free.bottom / scale; heroY = a + Math.max(46, (b - a) * 0.26); beamEnd = b - 14; }
}

vj = VJ.create({
  title: 'Abdução', tagline: 'Um toque dá impulso ao disco. Passe pelos vãos entre as pedras.', accent: ACC, unit: ['vão', 'vãos'],
  rank: { url: 'https://script.google.com/macros/s/AKfycbwXY6gvJncRIiYlsgszN8psqeo8umm5JoTmxw02-0ntXYEYvadANJ5KDtruppyebdwn/exec', prefix: 'vdl_', uidKey: 'vdl_uid' },
  resize, update, draw, resumeTap: true,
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
  const sync = () => { name.innerHTML = 'Piloto · <b>' + PILOTS[pilotIdx] + '</b>'; btns.forEach((b, i) => { b.setAttribute('aria-checked', i === pilotIdx ? 'true' : 'false'); }); };
  PILOTS.forEach((p, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', p);
    const cv = document.createElement('canvas'), d = Math.min(window.devicePixelRatio || 1, 3); cv.width = cv.height = Math.round(48 * d);
    const c = cv.getContext('2d'); c.scale(d, d); c.translate(24, 24);
    c.save(); c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.clip(); c.fillStyle = '#1C2444'; c.fillRect(-24, -24, 48, 48); c.translate(0, 2); drawPilot(c, i, 15); c.restore();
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
