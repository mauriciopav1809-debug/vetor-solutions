/* Insônia: cenários para olhar até o sono chegar. Pixel art desenhada no próprio aparelho, no mesmo âmbar escuro do jogo
   (canal azul em zero, só retas e 45°). Leve de propósito: tela pequena ampliada, 10 quadros por segundo, e para de
   desenhar quando a tela some. Cada cenário pode ligar o som que combina, da aba Sons. */
(() => {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const CHAVE = 'insonia:cenarios';
  const FPS = 10;
  const pref = { som: true, ultimo: '' };
  try { const g = JSON.parse(localStorage.getItem(CHAVE) || '{}'); if (typeof g.som === 'boolean') pref.som = g.som; if (typeof g.ultimo === 'string') pref.ultimo = g.ultimo; } catch { /* sem armazenamento */ }
  const salva = () => { try { localStorage.setItem(CHAVE, JSON.stringify(pref)); } catch { /* idem */ } };

  // ---------- desenho ----------
  const tela = $('#cenario-tela');
  const ctx = tela.getContext('2d', { alpha: false });
  let W = 100, H = 180;
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const p = (x, y, c) => r(x, y, 1, 1, c);
  // Sorteio com semente: o cenário fica igual a cada quadro e só muda quando a tela muda de tamanho.
  const semente = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const entre = (rnd, a, b) => a + rnd() * (b - a);
  const nivel = (cores, v) => cores[Math.max(0, Math.min(cores.length - 1, Math.floor(v * cores.length)))];

  // peças comuns
  const ESTRELAS = ['#1c0e00', '#2a1600', '#3d2000', '#5e3300'];
  const ceu = (rnd, n, y0, y1, x0 = 0, x1 = W) => Array.from({ length: n }, () => ({ x: Math.floor(entre(rnd, x0, x1)), y: Math.floor(entre(rnd, y0, y1)), b: rnd(), v: entre(rnd, 0.05, 0.25), f: rnd() * 6.28 }));
  const pintaCeu = (lista, t) => { for (const e of lista) p(e.x, e.y, nivel(ESTRELAS, e.b * 0.7 + 0.3 * (0.5 + 0.5 * Math.sin(t * e.v + e.f)))); };
  // Lua sem curva: um quadrado de cantos cortados a 45°.
  const lua = (cx, cy, k, c, borda) => {
    for (let dy = -k; dy <= k; dy++) {
      const m = k - Math.max(0, Math.abs(dy) - Math.ceil(k * 0.42));
      r(cx - m, cy + dy, 2 * m + 1, 1, c);
    }
    if (borda) { r(cx - Math.floor(k / 3), cy - Math.floor(k / 3), 2, 1, borda); r(cx + Math.floor(k / 4), cy + Math.floor(k / 5), 2, 2, borda); }
  };
  // Losango de luz em volta de uma chama ou lâmpada, em faixas chapadas (sem degradê).
  const halo = (cx, cy, raios, cores, yMin = -1e9, yMax = 1e9) => {
    for (let k = 0; k < raios.length; k++) {
      const R = raios[k];
      for (let dy = -R; dy <= R; dy++) {
        const y = cy + dy;
        if (y < yMin || y > yMax) continue;
        const m = R - Math.abs(dy);
        r(cx - m, y, 2 * m + 1, 1, cores[k]);
      }
    }
  };
  // Pinheiro em degraus de 45°.
  const pinheiro = (cx, base, alt, c) => {
    const lv = Math.max(2, Math.round(alt / 7));
    for (let y = 0; y < alt; y++) {
      const fr = y / alt;
      const meia = Math.floor((y % Math.ceil(alt / lv)) * 0.55 + fr * alt * 0.1) + 1;
      r(cx - meia, base - alt + y, 2 * meia + 1, 1, c);
    }
    r(cx, base - 1, 1, 3, c);
  };

  // ---------- os 8 cenários ----------
  const CENARIOS = [
    {
      id: 'fogueira', nome: 'Fogueira na floresta', sons: ['lareira'],
      monta(rnd) {
        const chao = Math.round(H * 0.62);
        const fundo = [];
        for (let x = -4; x < W + 6; x += Math.floor(entre(rnd, 6, 12))) fundo.push({ x, a: Math.floor(entre(rnd, H * 0.16, H * 0.3)) });
        const frente = [{ x: Math.floor(W * -0.02), a: Math.floor(H * 0.7) }, { x: Math.floor(W * 1.03), a: Math.floor(H * 0.64) }];
        return { chao, fundo, frente, est: ceu(rnd, Math.round(W * H / 220), 0, chao - H * 0.18), brasas: [], fx: Math.floor(W * 0.56), fy: Math.round(H * 0.8) };
      },
      pinta(s, t, rnd) {
        r(0, 0, W, H, '#000');
        pintaCeu(s.est, t);
        for (const a of s.fundo) pinheiro(a.x, s.chao + 1, a.a, '#080400');
        r(0, s.chao, W, H - s.chao, '#050200');
        const tremor = Math.round(Math.sin(t * 7.3) + Math.sin(t * 3.1));
        halo(s.fx, s.fy, [26 + tremor, 17 + tremor, 10], ['#0c0600', '#130900', '#1c0d00'], s.chao, H);
        // barraca, com o lado virado para o fogo um pouco aceso
        const bx = Math.floor(W * 0.26), by = Math.round(H * 0.77), ba = Math.floor(W * 0.17);
        for (let y = 0; y <= ba; y++) { r(bx - y, by - ba + y, y, 1, '#0d0600'); r(bx, by - ba + y, y, 1, '#1a0c00'); }
        for (let y = Math.floor(ba * 0.45); y <= ba; y++) r(bx - 1, by - ba + y, 2, 1, '#050200');
        // lenha cruzada a 45°
        for (let i = 0; i < 9; i++) { p(s.fx - 4 + i, s.fy + 2 - Math.floor(i / 2), '#2b1400'); p(s.fx + 4 - i, s.fy + 2 - Math.floor(i / 2), '#241100'); }
        // chama: colunas que sobem e descem cada uma no seu ritmo
        for (let dx = -4; dx <= 4; dx++) {
          const base = 12 - Math.abs(dx) * 2.6;
          const h = Math.max(1, Math.round(base + 1.6 * Math.sin(t * (5 + dx * 0.7) + dx * 2) + Math.sin(t * 11.3 + dx)));
          for (let y = 0; y < h; y++) {
            const c = y < h * 0.35 && Math.abs(dx) <= 1 ? '#e8901a' : y < h * 0.7 ? '#c46a00' : '#8f4a00';
            p(s.fx + dx, s.fy - y, c);
          }
        }
        // brasas subindo devagar
        if (rnd() < 0.25) s.brasas.push({ x: s.fx + entre(rnd, -2, 2), y: s.fy - 8, v: entre(rnd, 2, 4), d: entre(rnd, -0.6, 0.6), vida: 0 });
        s.brasas = s.brasas.filter((b) => (b.vida += 1 / FPS) < 4);
        for (const b of s.brasas) { b.y -= b.v / FPS; b.x += (b.d + 0.4 * Math.sin(t * 2 + b.v)) / FPS; p(b.x, b.y, b.vida < 1.5 ? '#c46a00' : b.vida < 3 ? '#7a3d00' : '#3d2000'); }
        for (const a of s.frente) pinheiro(a.x, H + 2, a.a, '#020100');
      },
    },
    {
      id: 'praia', nome: 'Praia ao luar', sons: ['oceano'],
      monta(rnd) {
        const hz = Math.round(H * 0.42);
        return { hz, lx: Math.floor(W * 0.66), ly: Math.round(H * 0.14), est: ceu(rnd, Math.round(W * H / 160), 0, hz - 2), marolas: Array.from({ length: Math.round(H / 5) }, () => ({ x: entre(rnd, 0, W), y: Math.floor(entre(rnd, hz + 2, H * 0.7)), w: Math.floor(entre(rnd, 2, 7)), v: entre(rnd, 0.3, 1.2) })), areia: Array.from({ length: Math.round(W * H / 120) }, () => ({ x: Math.floor(entre(rnd, 0, W)), y: Math.floor(entre(rnd, H * 0.74, H)) })) };
      },
      pinta(s, t, rnd) {
        r(0, 0, W, H, '#000');
        pintaCeu(s.est, t);
        lua(s.lx, s.ly, Math.max(4, Math.round(W * 0.06)), '#7a4400', '#5e3300');
        r(0, s.hz, W, H - s.hz, '#0b0500');
        for (const m of s.marolas) {
          const x = ((m.x + t * m.v) % (W + 10)) - 5;
          r(x, m.y, m.w, 1, m.y < s.hz + 12 ? '#170b00' : '#211000');
        }
        // reflexo da lua: traços que tremem na água
        for (let y = s.hz + 1; y < H * 0.72; y += 2) {
          const larg = 2 + Math.floor((y - s.hz) / 7);
          const tr = Math.sin(t * 1.3 + y * 0.9) * 0.5 + Math.sin(t * 0.7 + y * 0.31) * 0.5;
          const w = Math.max(1, Math.round(larg * (0.55 + 0.45 * tr)));
          r(s.lx - Math.floor(w / 2) + Math.round(Math.sin(t * 0.9 + y) * 1.2), y, w, 1, tr > 0.3 ? '#5e3300' : '#3a1c00');
        }
        // a onda sobe e desce na areia no mesmo ritmo lento do som do oceano (cerca de 14 s)
        const fase = (Math.sin(t * 2 * Math.PI * 0.071) + 1) / 2;
        const linha = Math.round(H * 0.72 + fase * H * 0.07);
        r(0, Math.round(H * 0.72), W, H, '#060300');
        r(0, Math.round(H * 0.72), W, linha - Math.round(H * 0.72), '#0a0500');
        for (let x = 0; x < W; x++) { const o = Math.round(Math.sin(x * 0.35 + t * 0.8) * 0.8); if ((x + Math.floor(t * 3)) % 7 !== 0) p(x, linha + o, '#452000'); }
        for (const a of s.areia) if (a.y > linha + 2) p(a.x, a.y, '#0d0600');
      },
    },
    {
      id: 'quarto', nome: 'Quarto com luar', sons: ['grilos'],
      monta(rnd) {
        const jx = Math.floor(W * 0.52), jy = Math.round(H * 0.14), jw = Math.floor(W * 0.36), jh = Math.round(H * 0.26);
        return { jx, jy, jw, jh, est: ceu(rnd, 14, jy + 1, jy + jh - 1, jx + 1, jx + jw - 1), poeira: Array.from({ length: 16 }, () => ({ u: rnd(), v: rnd(), s: entre(rnd, 0.01, 0.03), f: rnd() * 6.28 })) };
      },
      pinta(s, t) {
        const { jx, jy, jw, jh } = s;
        const piso = Math.round(H * 0.62);
        r(0, 0, W, H, '#070300');
        r(0, piso, W, H - piso, '#050200');
        for (let x = 0; x < W; x += 6) r(x, piso, 1, H - piso, '#040200');
        // janela: o céu de fora, a lua num dos vidros e a cruz do caixilho
        r(jx - 2, jy - 2, jw + 4, jh + 4, '#140900');
        r(jx, jy, jw, jh, '#000');
        pintaCeu(s.est, t);
        lua(jx + Math.floor(jw * 0.7), jy + Math.floor(jh * 0.3), Math.max(3, Math.round(jw * 0.12)), '#7a4400', '#5e3300');
        r(jx + Math.floor(jw / 2), jy, 1, jh, '#140900');
        r(jx, jy + Math.floor(jh / 2), jw, 1, '#140900');
        // o luar desce a 45° da janela até a cama, desenhando os vidros no lençol
        const desce = Math.round(H * 0.5);
        for (let y = 0; y < desce; y++) {
          const x0 = jx - y, y0 = jy + jh + 2 + y;
          if (y0 >= H) break;
          r(x0, y0, jw, 1, '#0b0500');
        }
        // cortina, que balança de leve na barra
        for (let y = jy - 4; y < jy + jh + 14; y++) {
          const bal = y > jy + jh * 0.5 ? Math.round(Math.sin(t * 0.45 + y * 0.12) * 1.2) : 0;
          for (let k = 0; k < 7; k++) p(jx - 9 + k + bal, y, k % 3 === 0 ? '#0d0600' : '#120800');
          for (let k = 0; k < 5; k++) p(jx + jw + 3 + k - bal, y, k % 3 === 1 ? '#0d0600' : '#120800');
        }
        r(jx - 11, jy - 5, jw + 24, 1, '#1c0e00');
        // quadrinho na parede e criado-mudo com abajur apagado e um copo
        r(Math.floor(W * 0.14), Math.round(H * 0.18), 9, 11, '#100800'); r(Math.floor(W * 0.14) + 1, Math.round(H * 0.18) + 1, 7, 9, '#080400');
        const cmx = Math.floor(W * 0.06), cmy = Math.round(H * 0.6);
        r(cmx, cmy, 13, 14, '#0c0600'); r(cmx + 1, cmy + 5, 11, 1, '#080400');
        r(cmx + 3, cmy - 7, 1, 7, '#140900'); for (let k = 0; k < 4; k++) r(cmx + 3 - k, cmy - 11 + k, 1 + 2 * k, 1, '#1a0c00');
        r(cmx + 9, cmy - 4, 2, 4, '#1f0f00');
        // a cama em primeiro plano: travesseiro e coberta com dobras
        const cy = Math.round(H * 0.7);
        r(0, cy, W, H - cy, '#0c0600');
        r(Math.floor(W * 0.08), cy - 6, Math.floor(W * 0.34), 7, '#140900');
        for (let k = 0; k < 4; k++) r(0, cy + 10 + k * 9, W, 1, '#080400');
        // onde o luar bate na cama, um tom mais claro (com a sombra da cruz)
        for (let y = cy; y < H; y++) {
          const x0 = jx - (y - jy - jh - 2);
          if (x0 + jw < 0) break;
          r(x0, y, jw, 1, '#1a0c00');
          r(x0 + Math.floor(jw / 2), y, 1, 1, '#0c0600');
          if (y === cy + Math.floor(jh / 2)) r(x0, y, jw, 1, '#0c0600');
        }
        // poeira dançando dentro do raio de luz
        for (const d of s.poeira) {
          const yy = jy + jh + 4 + Math.floor((d.v * (cy - jy - jh - 6) + t * d.s * 40) % (cy - jy - jh - 6));
          const x0 = jx - (yy - jy - jh - 2);
          const xx = x0 + Math.floor(d.u * jw + Math.sin(t * 0.3 + d.f) * 2);
          p(xx, yy, Math.sin(t * 0.8 + d.f) > 0 ? '#3a1c00' : '#241100');
        }
      },
    },
    {
      id: 'corredor', nome: 'Corredor de hotel vazio', sons: ['ventilador'],
      monta() {
        const cx = Math.floor(W / 2), cy = Math.round(H * 0.42), e = Math.max(5, Math.floor(W * 0.08)), f = Math.round(e * 1.5);
        // distâncias até cada arandela: cada vez mais perto da vista, cada vez mais espaçadas
        const marcas = [];
        for (let d = 3; d < W; d = Math.round(d * 1.55 + 2)) marcas.push(d);
        return { cx, cy, e, f, marcas };
      },
      pinta(s, t) {
        const { cx, cy, e, f, marcas } = s;
        r(0, 0, W, H, '#0e0700');
        // teto e piso: as diagonais a 45° que saem dos cantos do fundo
        for (let y = 0; y < cy - f; y++) { const m = cy - f - y; r(cx - e - m, y, 2 * (e + m) + 1, 1, '#080400'); }
        for (let y = cy + f; y < H; y++) { const m = y - cy - f; r(cx - e - m, y, 2 * (e + m) + 1, 1, '#0b0500'); }
        // listras do carpete
        for (const d of marcas) { const y = cy + f + d; if (y < H) r(cx - e - d, y, 2 * (e + d) + 1, 1, '#120800'); }
        // fundo do corredor: uma porta com luz morna que respira bem devagar
        r(cx - e, cy - f, 2 * e + 1, 2 * f + 1, '#140900');
        const resp = 0.5 + 0.5 * Math.sin(t * 0.35);
        r(cx - Math.floor(e / 2), cy - f + 2, e, 2 * f - 1, resp > 0.5 ? '#3a1c00' : '#2b1400');
        // portas e arandelas nas paredes, cada vez maiores para perto
        marcas.forEach((d, i) => {
          for (const lado of [-1, 1]) {
            const x = cx + lado * (e + d);
            if (x < -6 || x > W + 6) continue;
            const alt = f + d, larg = Math.max(1, Math.floor(d * 0.35));
            if (i % 2 === 0) { // porta
              const xp = lado < 0 ? x : x - larg;
              r(xp, cy - Math.floor(alt * 0.55), larg, Math.floor(alt * 0.55) + alt - 1, '#070300');
            } else { // arandela
              const pisca = i === 3 && lado === 1 && Math.sin(t * 0.9) > 0.92;
              const brilho = Math.max(1, Math.floor(d / 9));
              halo(x, cy - Math.floor(alt * 0.35), [brilho * 3, brilho * 2], ['#160a00', '#1f0f00']);
              r(x - Math.floor(brilho / 2), cy - Math.floor(alt * 0.35) - brilho, brilho + 1, brilho * 2, pisca ? '#5e3300' : '#8f4a00');
            }
          }
        });
        // o mesmo carpete de novo por cima das portas
        for (let y = cy + f; y < H; y++) { const m = y - cy - f; p(cx - e - m, y, '#140900'); p(cx + e + m, y, '#140900'); }
      },
    },
    {
      id: 'cabana', nome: 'Cabana na chuva', sons: ['chuva'],
      monta(rnd) {
        const jx = Math.floor(W * 0.18), jy = Math.round(H * 0.16), jw = Math.floor(W * 0.64), jh = Math.round(H * 0.36);
        return { jx, jy, jw, jh, pingos: Array.from({ length: Math.round(jw * jh / 28) }, () => ({ x: rnd() * (jw + jh), y: rnd() * jh, v: entre(rnd, 14, 22) })), gotas: Array.from({ length: 9 }, () => ({ x: Math.floor(rnd() * jw), y: rnd() * jh, v: entre(rnd, 0.6, 2), pausa: rnd() * 6 })), arvores: Array.from({ length: 6 }, () => ({ x: Math.floor(rnd() * jw), a: Math.floor(entre(rnd, jh * 0.3, jh * 0.7)) })) };
      },
      pinta(s, t) {
        const { jx, jy, jw, jh } = s;
        r(0, 0, W, H, '#090400');
        for (let y = 2; y < H; y += 5) r(0, y, W, 1, '#060300');
        // vela no parapeito: a chama treme e a luz em volta treme junto
        const vx = Math.floor(W * 0.68), vy = jy + jh + 4;
        const tr = Math.round(Math.sin(t * 6.1) * 0.7 + Math.sin(t * 2.3) * 0.6);
        halo(vx, vy - 3, [20 + tr, 12 + tr, 6], ['#0d0600', '#140900', '#1c0d00']);
        // janela: árvores lá fora e a chuva caindo a 45°
        r(jx - 2, jy - 2, jw + 4, jh + 4, '#1a0c00');
        r(jx, jy, jw, jh, '#000');
        for (const a of s.arvores) for (let y = 0; y < a.a; y++) { const m = Math.floor(y / 2); r(jx + a.x - m, jy + jh - a.a + y, 2 * m + 1, 1, '#050200'); }
        ctx.save(); ctx.beginPath(); ctx.rect(jx, jy, jw, jh); ctx.clip();
        for (const d of s.pingos) {
          const k = (d.y + t * d.v) % jh;
          const x = jx + ((d.x - k) % (jw + jh) + jw + jh) % (jw + jh);
          for (let i = 0; i < 3; i++) p(x + i, jy + k - i, i ? '#170b00' : '#241200');
        }
        ctx.restore();
        // gotas escorrendo no vidro, aos trancos
        for (const g of s.gotas) {
          const ciclo = (t * g.v + g.pausa) % (jh + 8);
          const y = Math.floor(Math.max(0, ciclo - 8));
          if (y < jh - 1) { p(jx + g.x, jy + y, '#3d2000'); if (y > 0) p(jx + g.x, jy + y - 1, '#1c0e00'); }
        }
        r(jx + Math.floor(jw / 2), jy, 2, jh, '#1a0c00');
        r(jx, jy + Math.floor(jh / 2), jw, 2, '#1a0c00');
        r(jx - 4, jy + jh + 2, jw + 8, 3, '#1f0f00');
        r(vx - 1, vy - 6, 3, 6, '#2b1400');
        const ch = 2 + (Math.sin(t * 7.7) > 0.2 ? 1 : 0);
        for (let y = 0; y < ch; y++) p(vx, vy - 7 - y, y === 0 ? '#e8901a' : '#c46a00');
        // poltrona e manta em primeiro plano
        const py = Math.round(H * 0.74);
        r(0, py, W, H - py, '#050200');
        r(Math.floor(W * 0.05), py - 10, Math.floor(W * 0.4), H, '#0c0600');
        for (let k = 0; k < 5; k++) r(Math.floor(W * 0.05) + k * 5, py - 4, 2, H, '#100800');
      },
    },
    {
      id: 'lago', nome: 'Barco no lago', sons: ['riacho'],
      monta(rnd) {
        const hz = Math.round(H * 0.5);
        const picos = Array.from({ length: 4 }, () => ({ x: entre(rnd, -10, W + 10), a: entre(rnd, H * 0.05, H * 0.15) }));
        const serra = Array.from({ length: W }, (_, x) => hz - Math.max(2, ...picos.map((pk) => Math.round(pk.a - Math.abs(x - pk.x)))));
        return { hz, serra, lx: Math.floor(W * 0.3), ly: Math.round(H * 0.15), est: ceu(rnd, Math.round(W * H / 170), 0, hz - 10), vagal: Array.from({ length: 12 }, () => ({ x: Math.floor(entre(rnd, 2, W - 2)), y: Math.floor(entre(rnd, H * 0.86, H - 3)), f: rnd() * 6.28, v: entre(rnd, 0.15, 0.4) })), rip: Array.from({ length: Math.round(H / 4) }, () => ({ x: entre(rnd, 0, W), y: Math.floor(entre(rnd, hz + 2, H * 0.92)), w: Math.floor(entre(rnd, 2, 6)), v: entre(rnd, 0.2, 0.7) })) };
      },
      pinta(s, t) {
        r(0, 0, W, H, '#000');
        pintaCeu(s.est, t);
        lua(s.lx, s.ly, Math.max(4, Math.round(W * 0.055)), '#7a4400', '#5e3300');
        for (let x = 0; x < W; x++) r(x, s.serra[x], 1, s.hz - s.serra[x], '#080400');
        r(0, s.hz, W, H - s.hz, '#060300');
        // a serra refletida na água, mais apagada
        for (let x = 0; x < W; x++) r(x, s.hz, 1, Math.floor((s.hz - s.serra[x]) * 0.6), '#040200');
        for (const m of s.rip) r(((m.x - t * m.v) % (W + 8) + W + 8) % (W + 8) - 4, m.y, m.w, 1, '#110800');
        for (let y = s.hz + 2; y < H * 0.85; y += 2) {
          const w = Math.max(1, Math.round((2 + (y - s.hz) / 9) * (0.6 + 0.4 * Math.sin(t * 1.1 + y * 0.7))));
          r(s.lx - Math.floor(w / 2) + Math.round(Math.sin(t * 0.8 + y * 0.5)), y, w, 1, Math.sin(t + y) > 0.2 ? '#3a1c00' : '#241100');
        }
        // o barco, que sobe e desce de leve
        const bx = Math.floor(W * 0.6), by = Math.round(H * 0.68) + Math.round(Math.sin(t * 1.2));
        const bl = Math.floor(W * 0.28);
        for (let y = 0; y < 5; y++) r(bx - bl / 2 + y, by + y, bl - 2 * y, 1, y === 0 ? '#2b1400' : '#170b00');
        for (let k = 0; k < 10; k++) p(bx + 3 + k, by - 1 - Math.floor(k / 2), '#241100');
        r(bx - 6, by - 4, 3, 4, '#170b00'); r(bx - 6, by - 6, 3, 2, '#1c0e00');
        // anéis na água em volta do barco
        const anel = (t * 2) % 8;
        r(bx - bl / 2 - anel, by + 5, bl + 2 * anel, 1, anel < 5 ? '#170b00' : '#0d0600');
        // juncos e vaga-lumes na margem de cá
        for (let x = 0; x < W; x += 2) { const a = 4 + ((x * 7) % 9); if (x < W * 0.3 || x > W * 0.75) r(x + Math.round(Math.sin(t * 0.5 + x * 0.3) * 0.6), H - a, 1, a, '#030100'); }
        for (const v of s.vagal) if (Math.sin(t * v.v * 6.28 + v.f) > 0.75) p(v.x + Math.round(Math.sin(t * 0.3 + v.f) * 2), v.y + Math.round(Math.cos(t * 0.23 + v.f)), '#8f4a00');
      },
    },
    {
      id: 'trem', nome: 'Trem noturno', sons: ['marrom'],
      monta(rnd) {
        const jx = Math.floor(W * 0.12), jy = Math.round(H * 0.2), jw = Math.floor(W * 0.76), jh = Math.round(H * 0.3);
        const morro = [];
        let y = jh * 0.55;
        for (let x = 0; x < 400; x++) { y += rnd() < 0.5 ? -1 : 1; y = Math.max(jh * 0.35, Math.min(jh * 0.8, y)); morro.push(Math.round(y)); }
        return { jx, jy, jw, jh, morro, luzes: Array.from({ length: 34 }, () => ({ x: rnd() * 400, y: Math.floor(entre(rnd, jh * 0.78, jh * 0.95)), f: rnd() })), est: ceu(rnd, 18, 1, jh * 0.4, 1, jw - 1) };
      },
      pinta(s, t) {
        const { jx, jy, jw, jh } = s;
        // o vagão balança um ponto a cada junta do trilho
        const sac = (t % 1.3) < 0.12 ? 1 : 0;
        r(0, 0, W, H, '#070300');
        r(jx - 3, jy - 3 + sac, jw + 6, jh + 6, '#120800');
        ctx.save(); ctx.translate(jx, jy + sac); ctx.beginPath(); ctx.rect(0, 0, jw, jh); ctx.clip();
        r(0, 0, jw, jh, '#000');
        pintaCeu(s.est, t);
        lua(Math.floor(jw * 0.78), Math.floor(jh * 0.3), 4, '#5e3300');
        // morros longe passam devagar, luzes de casas um pouco mais rápido, postes bem rápido
        const d1 = t * 1.5;
        for (let x = 0; x < jw; x++) { const y = s.morro[Math.floor((x + d1) % 400)]; r(x, y, 1, jh - y, '#060300'); }
        for (const l of s.luzes) { const x = ((l.x - t * 4) % 400 + 400) % 400; if (x < jw) p(x, l.y, Math.sin(t * 0.7 + l.f * 9) > -0.6 ? '#8f4a00' : '#5e3300'); }
        const poste = ((-t * 34) % 90 + 90) % 90;
        if (poste < jw + 4) { r(poste, 2, 2, jh, '#030100'); r(poste - 3, 5, 8, 1, '#030100'); }
        r(0, Math.floor(jh * 0.1), jw, 1, '#0a0500');
        ctx.restore();
        r(jx - 3, jy + jh + 3 + sac, jw + 6, 3, '#1a0c00');
        // abajur de leitura apagado, mesinha com xícara e o encosto do banco
        r(jx + jw - 6, jy - 12, 6, 2, '#140900');
        const mx = Math.floor(W * 0.32), my = Math.round(H * 0.6);
        r(mx, my, Math.floor(W * 0.36), 3, '#140900'); r(mx + Math.floor(W * 0.17), my + 3, 2, 12, '#0c0600');
        r(mx + 6, my - 4, 4, 4, '#2b1400'); r(mx + 10, my - 3, 1, 2, '#2b1400');
        if (Math.sin(t * 0.6) > 0) p(mx + 7 + Math.round(Math.sin(t * 1.3)), my - 6 - Math.floor((t * 1.5) % 3), '#1c0e00');
        r(0, Math.round(H * 0.74), W, H, '#0c0600');
        for (let k = 0; k < W; k += 8) r(k, Math.round(H * 0.74), 1, H, '#090400');
      },
    },
    {
      id: 'campo', nome: 'Campo de estrelas', sons: ['grilos'],
      monta(rnd) {
        const hz = Math.round(H * 0.8);
        const via = [];
        for (let i = 0; i < W * H / 40; i++) { const u = rnd(); const x = Math.floor(u * (W + H * 0.8) - H * 0.4); const y = Math.floor(entre(rnd, 0, hz) ); if (Math.abs((x - W * 0.2) - (hz - y) * 0.9) < W * 0.14 * (0.4 + rnd())) via.push({ x, y }); }
        return { hz, est: ceu(rnd, Math.round(W * H / 90), 0, hz - 1), via, capim: Array.from({ length: Math.ceil(W / 1.3) }, (_, i) => ({ x: Math.floor(i * 1.3), a: Math.floor(entre(rnd, 4, H * 0.12)), f: rnd() * 0.6 })), prox: entre(rnd, 8, 25), cad: null };
      },
      pinta(s, t, rnd) {
        r(0, 0, W, H, '#000');
        for (const v of s.via) p(v.x, v.y, (v.x + v.y) % 3 ? '#110800' : '#1a0c00');
        pintaCeu(s.est, t);
        // de vez em quando, uma estrela cadente a 45°
        if (!s.cad && t > s.prox) s.cad = { x: entre(rnd, W * 0.3, W), y: entre(rnd, 0, s.hz * 0.4), t0: t };
        if (s.cad) {
          const k = (t - s.cad.t0) * 30;
          for (let i = 0; i < 6; i++) p(s.cad.x - k + i, s.cad.y + k - i, i === 0 ? '#7a4400' : i < 3 ? '#3d2000' : '#1c0e00');
          if (k > W * 0.5) { s.cad = null; s.prox = t + entre(rnd, 25, 60); }
        }
        // uma árvore sozinha no horizonte
        const ax = Math.floor(W * 0.78);
        for (let y = 0; y < 14; y++) { const m = y < 9 ? Math.min(y, 9 - y) + 2 : 0; r(ax - m, s.hz - 18 + y, 2 * m + 1, 1, '#0a0500'); }
        r(ax, s.hz - 6, 1, 7, '#0a0500');
        r(0, s.hz, W, H - s.hz, '#070300');
        // capim alto em primeiro plano; o vento passa como uma onda de um lado ao outro
        for (const c of s.capim) {
          const vento = Math.sin(t * 0.8 - c.x * 0.12 + c.f);
          const inc = vento > 0.55 ? 1 : vento < -0.7 ? -1 : 0;
          const topo = H - c.a;
          r(c.x, topo + Math.ceil(c.a / 2), 1, Math.floor(c.a / 2) + 1, '#0e0700');
          r(c.x + inc, topo, 1, Math.ceil(c.a / 2), '#0e0700');
        }
      },
    },
  ];

  // ---------- quadro ----------
  let atual = null, estadoCena = null, rnd = semente(1), tIni = 0, tQuadro = 0, S = 4;
  const mede = () => {
    const w = innerWidth, h = innerHeight;
    S = Math.max(2, Math.round(Math.min(w / 110, h / 190)));
    W = Math.ceil(w / S); H = Math.ceil(h / S);
    tela.width = W; tela.height = H;
    tela.style.width = `${W * S}px`; tela.style.height = `${H * S}px`;
    if (atual) { rnd = semente(atual.id.length * 977 + W * 31 + H); estadoCena = atual.monta(rnd); }
  };
  const desenha = () => {
    clearTimeout(tQuadro);
    if (!atual || document.visibilityState !== 'visible') return;
    atual.pinta(estadoCena, (performance.now() - tIni) / 1000, rnd);
    tQuadro = setTimeout(desenha, 1000 / FPS);
  };
  addEventListener('resize', () => { if (atual) { mede(); desenha(); } });
  document.addEventListener('visibilitychange', desenha);

  // ---------- som do cenário: só liga o que estava desligado, e desliga só o que ligou ----------
  const meus = new Set();
  const sons = () => window.__insoniaSons;
  const ligaSomDe = (c) => {
    if (!pref.som || !c || !sons()?.liga) return;
    for (const id of c.sons) if (!sons().tocando.includes(id)) { sons().liga(id); meus.add(id); }
  };
  const desligaMeus = () => { for (const id of meus) sons()?.desliga?.(id); meus.clear(); };

  // ---------- tela ----------
  const sec = $('#cenarios'), escolha = $('#cenarios-escolha'), barra = $('#cenario-barra'), nome = $('#cenario-nome'), chaveSom = $('#cenario-som');
  const lista = $('#lista-cenarios');
  let tBarra = 0;
  const mostraBarra = () => { barra.classList.add('vis'); clearTimeout(tBarra); tBarra = setTimeout(() => barra.classList.remove('vis'), 4000); };
  const pintaSom = () => chaveSom.setAttribute('aria-pressed', String(pref.som));
  const abre = (c) => {
    desligaMeus();
    atual = c;
    pref.ultimo = c.id; salva();
    mede();
    tIni = performance.now();
    escolha.hidden = true;
    tela.hidden = false;
    sec.classList.add('vendo');
    nome.textContent = c.nome;
    ligaSomDe(c);
    mostraBarra();
    desenha();
  };
  const voltaEscolha = () => {
    desligaMeus();
    atual = null; clearTimeout(tQuadro);
    tela.hidden = true;
    sec.classList.remove('vendo');
    barra.classList.remove('vis');
    escolha.hidden = false;
    sec.scrollTop = 0;
    (lista.querySelector(`[data-cenario="${pref.ultimo}"]`) || lista.querySelector('button'))?.focus({ preventScroll: true });
  };
  for (const c of CENARIOS) {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'botao botao--fraco';
    b.dataset.cenario = c.id;
    b.textContent = c.nome;
    b.addEventListener('click', () => abre(c));
    li.append(b);
    lista.append(li);
  }
  tela.addEventListener('pointerdown', mostraBarra);
  $('#cenario-volta').addEventListener('click', voltaEscolha);
  chaveSom.addEventListener('click', () => {
    pref.som = !pref.som; salva(); pintaSom();
    if (pref.som) ligaSomDe(atual); else desligaMeus();
    mostraBarra();
  });
  addEventListener('keydown', (e) => { if (atual && e.key === 'Escape') voltaEscolha(); else if (atual) mostraBarra(); });
  // Sair da aba: para de desenhar e desliga o som que o cenário tinha ligado.
  $('#fecha-cenarios').addEventListener('click', voltaEscolha);
  pintaSom();

  window.__insoniaCenarios = { ids: CENARIOS.map((c) => c.id), abre: (id) => { const c = CENARIOS.find((x) => x.id === id); if (c) abre(c); }, get atual() { return atual?.id || ''; } };
})();
