/* Coral: conduza a cobra-coral pelo tabuleiro. Ovos valem 1; o ratinho, que anda devagar, vale 5. */
(() => {
'use strict';
const { clamp, lerp, easeOut, easeOutBack, rr } = VJ.util;
const COLS = 12, ROWS = 18, CAP = COLS * ROWS, TAU = Math.PI * 2, rnd = Math.random;
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0]; // 0 cima, 1 direita, 2 baixo, 3 esquerda
const BONE = '#F2EEE6', ACC = '#FF7A6B', RED = '#E2463C', BLACK = '#0B0B0E', CREAM = '#F3E6B3';
const FONT = "'Outfit',system-ui,sans-serif";

let ctx = null, W = 360, H = 700, CS = 27, bx = 18, by = 120, boardImg = null, vj = null, A = null;
const G = { dir: 1, q: [], snake: [], prevTail: 0, acc: 0, started: false, eaten: 0, score: 0, food: -1, foodT: 0, ha: 0, bite: 0, shake: 0, dieT: 0, dead: false, boardA: 0.4,
  mouse: null, demoT: 0 };
const occ = new Uint8Array(CAP);
const stepTime = () => Math.max(0.088, 0.2 - 0.0042 * G.eaten);
const cx = c => bx + ((c % COLS) + 0.5) * CS, cy = c => by + (Math.floor(c / COLS) + 0.5) * CS;

/* ----- som ----- */
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16];
const sfx = {
  turn() { A.voice({ type: 'sine', f1: 440, f2: 520, dur: 0.035, vol: 0.035 }); },
  eat(n) { const f = 330 * Math.pow(2, PENTA[n % PENTA.length] / 12); A.voice({ type: 'triangle', f1: f, dur: 0.16, vol: 0.14, send: 0.25 }); A.voice({ type: 'sine', f1: f * 2, dur: 0.1, vol: 0.05, at: 0.03 }); },
  mouse() { [0, 0.09].forEach(at => A.voice({ type: 'sine', f1: 2100, f2: 2900, dur: 0.06, vol: 0.05, at })); },
  catch() { [523.25, 783.99, 1046.5].forEach((f, i) => A.voice({ type: 'sine', f1: f, dur: 0.3, vol: 0.13, at: i * 0.07, send: 0.4 })); },
  gone() { A.voice({ type: 'sine', f1: 700, f2: 300, dur: 0.2, vol: 0.05 }); },
  die() { A.voice({ type: 'sine', f1: 130, f2: 40, dur: 0.6, vol: 0.45 }); A.noise({ dur: 0.3, vol: 0.2, ft: 'lowpass', freq: 600 }); },
};

/* ----- regra (a mesma do jogo original; o cristal dourado virou um ratinho que anda) ----- */
function resetGame() {
  occ.fill(0); G.snake = [];
  const y = Math.floor(ROWS / 2);
  for (let i = 0; i < 3; i++) { const c = y * COLS + (4 - i); G.snake.push(c); occ[c] = 1; }
  G.prevTail = G.snake[2]; G.dir = 1; G.q.length = 0; G.started = false; G.score = 0; G.eaten = 0; G.acc = 0; G.mouse = null;
  G.ha = 0; G.shake = 0; G.bite = 0; G.dead = false; G.dieT = 0; G.food = -1;
  spawnFood();
}
function freeCell() {
  const m = G.mouse ? G.mouse.c : -1;
  for (let i = 0; i < 60; i++) { const c = Math.floor(rnd() * CAP); if (!occ[c] && c !== G.food && c !== m) return c; }
  for (let c = 0; c < CAP; c++) if (!occ[c] && c !== G.food && c !== m) return c;
  return -1;
}
function spawnFood() { G.food = freeCell(); G.foodT = 0; }
function spawnMouse() { const c = freeCell(); if (c >= 0) { G.mouse = { c, from: c, t: 1, life: 9, wait: 0.5, face: 1 }; sfx.mouse(); } }
function turn(d) {
  if (vj.state !== 'play' || G.dead) return;
  const ref = G.q.length ? G.q[G.q.length - 1] : G.dir;
  if (d === ref || d === ((ref + 2) & 3)) return;
  if (G.q.length >= 2) return;
  G.q.push(d); sfx.turn();
  if (!G.started) { G.started = true; G.acc = stepTime() * 0.98; vj.hint(null); }
}
function tick() {
  const d = G.q.length ? G.q.shift() : G.dir; G.dir = d;
  const s = G.snake, head = s[0], hx = (head % COLS) + DX[d], hy = Math.floor(head / COLS) + DY[d];
  if (hx < 0 || hx >= COLS || hy < 0 || hy >= ROWS) { die('A coral bateu na borda.'); return; }
  const c = hy * COLS + hx, isMouse = !!G.mouse && c === G.mouse.c, grow = (c === G.food || isMouse), tailC = s[s.length - 1];
  if (occ[c] && !(c === tailC && !grow)) { die('A coral mordeu o próprio corpo.'); return; }
  s.unshift(c); occ[c] = 1;
  if (grow) G.prevTail = s[s.length - 1];
  else { const t = s.pop(); occ[t] = 0; G.prevTail = t; }
  if (c === G.food) {
    G.score += 1; G.eaten++; G.bite = 1; burst(cx(c), cy(c), BONE, 10); floatText(cx(c), cy(c) - 10, '+1', BONE); sfx.eat(G.eaten); vj.haptic(8);
    G.food = -1; spawnFood();
    if (!G.mouse && G.eaten >= 3 && rnd() < 0.2) spawnMouse();
  } else if (isMouse) {
    G.score += 5; G.eaten++; G.bite = 1.4; burst(cx(c), cy(c), ACC, 20); floatText(cx(c), cy(c) - 10, '+5', ACC); sfx.catch(); vj.haptic([10, 30, 16]);
    G.mouse = null;
  }
  if (grow) vj.setScore(G.score);
  if (s.length >= CAP) die('A coral ocupou o tabuleiro inteiro.');
}
function die(why) {
  G.dead = true; G.dieT = 0; G.shake = 1; sfx.die(); vj.haptic([30, 40, 60]);
  const h = G.snake[0], d = G.dir, hx = cx(h) + DX[d] * CS * 0.5, hy = cy(h) + DY[d] * CS * 0.5;
  for (let i = 0; i < 16; i++) spawnP(hx, hy, (rnd() - 0.5) * 240 - DX[d] * 50, (rnd() - 0.5) * 240 - DY[d] * 50, 0.5 + rnd() * 0.5, 1.5 + rnd() * 2.5, rnd() < 0.5 ? BONE : ACC);
  vj.over(G.score, { msg: why, delay: 1000 });
}
/* o ratinho anda uma casa de cada vez, devagar, e tende a se afastar da cabeça da cobra */
function mouseStep(dt) {
  const m = G.mouse; if (!m) return;
  m.life -= dt; if (m.t < 1) m.t = Math.min(1, m.t + dt / 0.42);
  if (m.life <= 0) { burst(cx(m.c), cy(m.c), '#B9B4AA', 8); G.mouse = null; sfx.gone(); return; }
  if (m.t >= 1) {
    m.wait -= dt;
    if (m.wait <= 0) {
      const mx = m.c % COLS, my = Math.floor(m.c / COLS), h = G.snake[0], hx = h % COLS, hy = Math.floor(h / COLS);
      let best = -1, bs = -1e9, bd = 1;
      for (let d = 0; d < 4; d++) {
        const nx = mx + DX[d], ny = my + DY[d]; if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) continue;
        const c = ny * COLS + nx; if (occ[c] || c === G.food) continue;
        const sc = Math.abs(nx - hx) + Math.abs(ny - hy) + rnd() * 3.5; if (sc > bs) { bs = sc; best = c; bd = d; }
      }
      if (best >= 0) { m.from = m.c; m.c = best; m.t = 0; if (bd === 1 || bd === 3) m.face = bd === 1 ? 1 : -1; }
      m.wait = 0.22 + rnd() * 0.3;
    }
  }
}

/* ----- partículas e textos ----- */
const PN = 120, P = []; for (let i = 0; i < PN; i++) P.push({ a: 0, x: 0, y: 0, vx: 0, vy: 0, l: 0, m: 1, s: 2, c: '#fff' });
let pi = 0;
function spawnP(x, y, vx, vy, life, size, col) { const p = P[pi]; pi = (pi + 1) % PN; p.a = 1; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.l = life; p.m = life; p.s = size; p.c = col; }
function burst(x, y, c, n) { for (let i = 0; i < n; i++) { const a = rnd() * TAU, v = 40 + rnd() * 110; spawnP(x, y, Math.cos(a) * v, Math.sin(a) * v, 0.35 + rnd() * 0.4, 1.2 + rnd() * 2, c); } }
const FT = []; for (let i = 0; i < 6; i++) FT.push({ a: 0, x: 0, y: 0, t: 0, s: '', c: '#fff' });
let fi = 0;
function floatText(x, y, s, c) { const f = FT[fi]; fi = (fi + 1) % 6; f.a = 1; f.x = x; f.y = y; f.t = 0; f.s = s; f.c = c; }

/* ----- demonstração na tela inicial: a coral dá voltas sozinha ----- */
const LOOP = []; (() => { const x0 = 2, x1 = 9, y0 = 6, y1 = 11; for (let x = x0; x < x1; x++) LOOP.push(y0 * COLS + x); for (let y = y0; y < y1; y++) LOOP.push(y * COLS + x1); for (let x = x1; x > x0; x--) LOOP.push(y1 * COLS + x); for (let y = y1; y > y0; y--) LOOP.push(y * COLS + x0); })();
function demoCells() {
  const st = 0.17, k = Math.floor(G.demoT / st), f = (G.demoT / st) % 1, L = LOOP.length, n = 11, cells = [];
  for (let i = 0; i < n; i++) cells.push(LOOP[((k - i) % L + L) % L]);
  const prev = LOOP[((k - n) % L + L) % L], h = cells[0], h1 = cells[1];
  const d = (h % COLS) > (h1 % COLS) ? 1 : (h % COLS) < (h1 % COLS) ? 3 : h > h1 ? 2 : 0;
  return { cells, prev, f, d };
}

function update(dt) {
  const st = vj.state;
  for (let i = 0; i < PN; i++) { const p = P[i]; if (!p.a) continue; p.l -= dt; if (p.l <= 0) { p.a = 0; continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.97; p.vy *= 0.97; }
  for (const f of FT) if (f.a) { f.t += dt; if (f.t > 0.8) f.a = 0; }
  G.bite = Math.max(0, G.bite - dt * 5); G.shake = Math.max(0, G.shake - dt * 2.6); G.foodT += dt;
  G.boardA += ((st === 'start' ? 0.42 : 1) - G.boardA) * (1 - Math.exp(-dt * 6));
  if (st === 'start') { G.demoT += dt; return; }
  if (G.dead) { G.dieT += dt; return; }
  if (st === 'play' && G.started) {
    G.acc += dt; const s = stepTime();
    while (G.acc >= s && !G.dead) { G.acc -= s; tick(); }
    if (!G.dead) mouseStep(dt);
  }
  const ta = (G.dir - 1) * Math.PI / 2; let da = ta - G.ha; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
  G.ha += da * Math.min(1, dt * 22);
}

/* ----- desenho ----- */
function buildBoard() {
  const dpr = vj.dpr, bw = COLS * CS, bh = ROWS * CS, pad = 10;
  boardImg = document.createElement('canvas'); boardImg.width = Math.round((bw + pad * 2) * dpr); boardImg.height = Math.round((bh + pad * 2) * dpr);
  const c = boardImg.getContext('2d'); c.scale(dpr, dpr);
  rr(c, 0, 0, bw + pad * 2, bh + pad * 2, 26); c.fillStyle = '#1C2927'; c.fill();
  c.lineWidth = 1; c.strokeStyle = 'rgba(242,238,230,.09)'; rr(c, 0.5, 0.5, bw + pad * 2 - 1, bh + pad * 2 - 1, 26); c.stroke();
  c.fillStyle = 'rgba(242,238,230,.1)';
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { c.beginPath(); c.arc(pad + (x + 0.5) * CS, pad + (y + 0.5) * CS, 1.1, 0, TAU); c.fill(); }
}
function snakePath(pts) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
}
function drawSnake(cells, prevTail, f, dirAngle, alpha, bite) {
  const n = cells.length, pts = [];
  const hx = lerp(cx(cells[1]), cx(cells[0]), f), hy = lerp(cy(cells[1]), cy(cells[0]), f);
  pts.push([hx, hy]);
  for (let i = 1; i < n; i++) pts.push([cx(cells[i]), cy(cells[i])]);
  pts.push([lerp(cx(prevTail), cx(cells[n - 1]), f), lerp(cy(prevTail), cy(cells[n - 1]), f)]);
  const lw = CS * 0.66, u = CS;
  ctx.save(); ctx.globalAlpha = alpha; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.translate(0, 3); snakePath(pts); ctx.lineWidth = lw; ctx.strokeStyle = 'rgba(0,0,0,.32)'; ctx.stroke(); ctx.translate(0, -3);
  snakePath(pts); ctx.lineWidth = lw + 2.5; ctx.strokeStyle = 'rgba(242,238,230,.2)'; ctx.stroke();
  ctx.lineWidth = lw; ctx.strokeStyle = RED; ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.setLineDash([1.2 * u, 1.2 * u]); ctx.lineDashOffset = -1.0 * u; ctx.strokeStyle = CREAM; ctx.stroke();
  ctx.setLineDash([0.8 * u, 1.6 * u]); ctx.lineDashOffset = -1.2 * u; ctx.strokeStyle = BLACK; ctx.stroke();
  ctx.setLineDash([]);
  // brilho no dorso
  ctx.lineCap = 'round'; ctx.lineWidth = lw * 0.16; ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.translate(-lw * 0.16, -lw * 0.16); snakePath(pts); ctx.stroke(); ctx.translate(lw * 0.16, lw * 0.16);
  // cabeça
  const sc = 1 + bite * 0.16;
  ctx.translate(hx, hy); ctx.rotate(dirAngle); ctx.scale(sc, sc);
  if (vj.state === 'play' && !G.dead && (vj.t * 0.9) % 1 < 0.16) { ctx.strokeStyle = '#FF8E86'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(CS * 0.4, 0); ctx.lineTo(CS * 0.66, 0); ctx.lineTo(CS * 0.78, -CS * 0.08); ctx.moveTo(CS * 0.66, 0); ctx.lineTo(CS * 0.78, CS * 0.08); ctx.stroke(); }
  ctx.fillStyle = BLACK; ctx.beginPath(); ctx.ellipse(CS * 0.06, 0, CS * 0.44, CS * 0.37, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = CREAM; ctx.beginPath(); ctx.ellipse(-CS * 0.2, 0, CS * 0.1, CS * 0.34, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = BONE; ctx.beginPath(); ctx.arc(CS * 0.16, -CS * 0.2, CS * 0.085, 0, TAU); ctx.arc(CS * 0.16, CS * 0.2, CS * 0.085, 0, TAU); ctx.fill();
  ctx.fillStyle = BLACK; ctx.beginPath(); ctx.arc(CS * 0.19, -CS * 0.2, CS * 0.04, 0, TAU); ctx.arc(CS * 0.19, CS * 0.2, CS * 0.04, 0, TAU); ctx.fill();
  ctx.restore();
}
function drawEgg(c) {
  const x = cx(c), y = cy(c) + Math.sin(vj.t * 3) * 1.2, s = easeOutBack(G.foodT / 0.35);
  const g = ctx.createRadialGradient(x, y, 1, x, y, CS * 0.75); g.addColorStop(0, 'rgba(242,238,230,.22)'); g.addColorStop(1, 'rgba(242,238,230,0)');
  ctx.fillStyle = g; ctx.fillRect(x - CS, y - CS, CS * 2, CS * 2);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.25);
  ctx.fillStyle = BONE; ctx.beginPath(); ctx.ellipse(0, 0, CS * 0.2, CS * 0.27, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-CS * 0.06, -CS * 0.1, CS * 0.05, CS * 0.08, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
function drawMouse(m) {
  const e = m.t * m.t * (3 - 2 * m.t), x = lerp(cx(m.from), cx(m.c), e), y = lerp(cy(m.from), cy(m.c), e) - Math.abs(Math.sin(m.t * Math.PI)) * 2.5;
  if (m.life < 2.2 && (vj.t * 7) % 1 < 0.4) return;
  const r = CS * 0.26;
  ctx.save(); ctx.translate(x, y); ctx.scale(m.face, 1);
  ctx.strokeStyle = '#E3A79A'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * 0.9, r * 0.3); ctx.quadraticCurveTo(-r * 1.7, r * 0.9, -r * 1.9, -r * 0.2 + Math.sin(vj.t * 6) * 2); ctx.stroke();
  ctx.fillStyle = '#C9C3B8'; ctx.beginPath(); ctx.ellipse(0, r * 0.15, r * 1.05, r * 0.78, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(r * 0.85, r * 0.2, r * 0.55, r * 0.45, 0.2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#E3A79A'; ctx.beginPath(); ctx.arc(r * 0.45, -r * 0.55, r * 0.38, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(r * 1.36, r * 0.3, r * 0.13, 0, TAU); ctx.fill();
  ctx.fillStyle = BLACK; ctx.beginPath(); ctx.arc(r * 0.95, r * 0.05, r * 0.11, 0, TAU); ctx.fill();
  ctx.restore();
}
function draw(c) {
  ctx = c;
  ctx.fillStyle = '#0D1213'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  if (G.shake > 0.02) ctx.translate((rnd() - 0.5) * G.shake * 9, (rnd() - 0.5) * G.shake * 9);
  ctx.globalAlpha = G.boardA;
  if (boardImg) ctx.drawImage(boardImg, bx - 10, by - 10, COLS * CS + 20, ROWS * CS + 20);
  if (vj.state === 'start') {
    const d = demoCells(); drawSnake(d.cells, d.prev, d.f, (d.d - 1) * Math.PI / 2, G.boardA + 0.25, 0);
  } else {
    ctx.globalAlpha = 1;
    if (G.food >= 0) drawEgg(G.food);
    if (G.mouse) drawMouse(G.mouse);
    const f = (!G.started || G.dead) ? 1 : clamp(G.acc / stepTime(), 0, 1);
    const blink = G.dead ? (G.dieT < 0.7 ? ((G.dieT * 9) % 1 < 0.5 ? 0.35 : 1) : 0.5) : 1;
    drawSnake(G.snake, G.prevTail, f, G.ha, blink, G.bite);
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < PN; i++) { const p = P[i]; if (!p.a) continue; ctx.globalAlpha = clamp(p.l / p.m, 0, 1); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU); ctx.fill(); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  for (const f of FT) { if (!f.a) continue; const k = f.t / 0.8; ctx.globalAlpha = 1 - k * k; ctx.font = '500 ' + Math.round(CS * 0.6) + 'px ' + FONT; ctx.fillStyle = f.c; ctx.fillText(f.s, f.x, f.y - easeOut(k) * CS); }
  ctx.restore(); ctx.globalAlpha = 1;
}
function resize(w, h) {
  W = w; H = h;
  const sT = vj ? vj.safeT : 0, sB = vj ? vj.safeB : 0, top = sT + clamp(h * 0.19, 112, 168), bot = sB + 26;
  CS = Math.max(12, Math.floor(Math.min((w - 36) / COLS, (h - top - bot - 20) / ROWS)));
  bx = Math.round((w - COLS * CS) / 2); by = Math.round(top + 10 + (h - top - bot - 20 - ROWS * CS) * 0.4);
  if (vj) buildBoard();
}

vj = VJ.create({
  title: 'Coral', tagline: 'Conduza a cobra-coral. Colha os ovos e não deixe o ratinho escapar.', accent: ACC, unit: ['ponto', 'pontos'],
  rank: { url: 'https://script.google.com/macros/s/AKfycbwt3vHhHNXw-QENhINZwur2GnmpcLSSYLxUJ2U4cj8dDar7cq7BlskBKsBCce4ktAyt8g/exec', jogo: 'cobrinha', prefix: 'cobrinha_', uidKey: 'jogos_uid' },
  resize, update, draw,
  onStart() { resetGame(); vj.hint(matchMedia('(pointer:coarse)').matches ? 'Deslize para qualquer lado' : 'Use as setas do teclado'); },
});
A = vj.audio;
resize(vj.w, vj.h); resetGame();

/* ----- entrada: deslizar, setas e WASD ----- */
let sw = null;
vj.canvas.addEventListener('pointerdown', e => { e.preventDefault(); if (vj.state === 'play') { sw = { x: e.clientX, y: e.clientY }; try { vj.canvas.setPointerCapture(e.pointerId); } catch (x) {} } });
vj.canvas.addEventListener('pointermove', e => {
  if (!sw || vj.state !== 'play') return;
  const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) >= 14) { turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0)); sw.x = e.clientX; sw.y = e.clientY; }
});
const endSw = () => { sw = null; };
vj.canvas.addEventListener('pointerup', endSw); vj.canvas.addEventListener('pointercancel', endSw);
const KEYS = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 };
document.addEventListener('keydown', e => { if (vj.sheet || vj.state !== 'play') return; if (e.code in KEYS) { e.preventDefault(); turn(KEYS[e.code]); } });
if (/[?&]demo/.test(location.search)) window.__dbg = () => ({ state: vj.state, score: G.score, started: G.started, snake: G.snake.slice(), food: G.food, mouse: G.mouse, dir: G.dir, dead: G.dead, CS, bx, by, step: stepTime() });
})();
