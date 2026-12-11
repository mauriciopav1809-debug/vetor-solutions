/* Insônia: sons de fundo para dormir, todos gerados no próprio aparelho (sem arquivo para baixar e sem direito autoral).
   Cada som é um trecho de ruído "assado" uma vez em memória e repetido sem emenda, passando por filtros e por
   ondas lentas que rodam dentro do próprio áudio. Nada depende de relógio do JavaScript: o som segue igual com a
   tela apagada, e o timer de desligar é uma rampa de volume já marcada no áudio. */
(() => {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const CHAVE = 'insonia:sons';
  const cfg = { vol: {}, min: 0 };
  try {
    const g = JSON.parse(localStorage.getItem(CHAVE) || '{}');
    if (g.vol && typeof g.vol === 'object') for (const [k, v] of Object.entries(g.vol)) if (typeof v === 'number') cfg.vol[k] = Math.max(0.05, Math.min(1, v));
    if ([0, 15, 30, 60, 90].includes(g.min)) cfg.min = g.min;
  } catch { /* sem armazenamento */ }
  const salva = () => { try { localStorage.setItem(CHAVE, JSON.stringify(cfg)); } catch { /* idem */ } };

  let AC = null, mestre = null;
  const buf = {};
  const tocando = new Map(); // id -> { g, para }

  const contexto = () => {
    if (AC) { if (AC.state !== 'running') AC.resume?.(); return AC; }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    // No iPhone, toca mesmo com a chave lateral no silencioso.
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* sem suporte */ }
    try {
      AC = new Ctx();
      mestre = AC.createGain();
      mestre.connect(AC.destination);
    } catch { AC = null; }
    return AC;
  };

  // ---------- trechos assados: estéreo, com o fim emendado no começo para a repetição não estalar ----------
  const EMENDA = 0.5;
  const assa = (seg, gera) => {
    const sr = AC.sampleRate, n = Math.floor(sr * seg);
    const b = AC.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      gera(d, sr, c);
      const e = Math.floor(sr * EMENDA);
      for (let i = 0; i < e; i++) { const k = i / e; d[n - e + i] = d[n - e + i] * (1 - k) + d[i] * k; }
    }
    return b;
  };
  const branco = (d) => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; };
  const rosa = (d) => {
    // Paul Kellet: ruído rosa por soma de filtros simples.
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    }
  };
  const marrom = (d) => { let u = 0; for (let i = 0; i < d.length; i++) { u = (u + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = u * 3.5; } };
  // Estalos e gotas: rajadas curtíssimas de ruído que caem em momentos sorteados.
  const graos = (d, sr, porSeg, durMin, durMax, ampMin, ampMax) => {
    const n = Math.floor((d.length / sr) * porSeg);
    for (let k = 0; k < n; k++) {
      const i0 = Math.floor(Math.random() * d.length);
      const dur = Math.floor(sr * (durMin + Math.random() * (durMax - durMin)));
      const a = ampMin + Math.random() * (ampMax - ampMin);
      for (let i = 0; i < dur && i0 + i < d.length; i++) d[i0 + i] += a * (Math.random() * 2 - 1) * Math.exp((-5 * i) / dur);
    }
  };
  // Cricri: pulsos agudos em grupos de três, cada grilo no seu compasso.
  const grilos = (d, sr, c) => {
    for (let g = 0; g < 4; g++) {
      const f = 4200 + Math.random() * 900, per = 0.7 + Math.random() * 0.6, amp = (0.05 + Math.random() * 0.06) * (g % 2 === c ? 1 : 0.55);
      for (let t = Math.random() * per; t < d.length / sr - 0.3; t += per * (0.92 + Math.random() * 0.16)) {
        for (let p = 0; p < 3; p++) {
          const i0 = Math.floor((t + p * 0.045) * sr), dur = Math.floor(0.028 * sr);
          for (let i = 0; i < dur && i0 + i < d.length; i++) d[i0 + i] += amp * Math.sin((2 * Math.PI * f * i) / sr) * Math.sin((Math.PI * i) / dur);
        }
      }
    }
  };
  // Passarinhos longe: poucos assobios curtos, bem baixos.
  const passaros = (d, sr, c) => {
    const n = 5;
    for (let k = 0; k < n; k++) {
      const t0 = Math.random() * (d.length / sr - 1.5), notas = 2 + Math.floor(Math.random() * 4);
      const base = 2400 + Math.random() * 1800, amp = (0.025 + Math.random() * 0.025) * (k % 2 === c ? 1 : 0.6);
      for (let q = 0; q < notas; q++) {
        const i0 = Math.floor((t0 + q * 0.16) * sr), dur = Math.floor((0.07 + Math.random() * 0.06) * sr);
        const f0 = base * (0.9 + Math.random() * 0.25), f1 = f0 * (1.15 + Math.random() * 0.3);
        let ph = 0;
        for (let i = 0; i < dur && i0 + i < d.length; i++) {
          const f = f0 + (f1 - f0) * (i / dur);
          ph += (2 * Math.PI * f) / sr;
          d[i0 + i] += amp * Math.sin(ph) * Math.sin((Math.PI * i) / dur);
        }
      }
    }
  };
  const pega = (nome) => {
    if (buf[nome]) return buf[nome];
    const fabrica = {
      branco: () => assa(6, branco),
      rosa: () => assa(6, rosa),
      marrom: () => assa(6, marrom),
      gotas: () => assa(9, (d, sr) => { graos(d, sr, 260, 0.002, 0.012, 0.05, 0.4); }),
      estalos: () => assa(9, (d, sr) => { graos(d, sr, 3, 0.001, 0.006, 0.3, 0.9); graos(d, sr, 14, 0.0006, 0.003, 0.08, 0.3); }),
      grilos: () => assa(10, grilos),
      passaros: () => assa(17, passaros),
    }[nome];
    buf[nome] = fabrica();
    return buf[nome];
  };

  // ---------- peças ----------
  const fonte = (nome, rate = 1) => { const s = AC.createBufferSource(); s.buffer = pega(nome); s.loop = true; s.loopStart = EMENDA; s.loopEnd = s.buffer.duration; s.playbackRate.value = rate; return s; };
  const filtro = (tipo, f, q = 0.707) => { const b = AC.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q; return b; };
  const ganho = (v) => { const g = AC.createGain(); g.gain.value = v; return g; };
  // Onda lenta somada a um parâmetro (volume ou filtro): o vaivém fica dentro do áudio.
  const onda = (param, hz, prof) => { const o = AC.createOscillator(); o.frequency.value = hz; const g = ganho(prof); o.connect(g).connect(param); return o; };
  const liga = (...nos) => { for (let i = 0; i < nos.length - 1; i++) nos[i].connect(nos[i + 1]); return nos[nos.length - 1]; };

  // Cada som monta seu circuito até "saida" e devolve o que precisa começar e parar.
  // Ganhos acertados para todos soarem com a mesma intensidade (medida de loudness, cerca de -23,5 LUFS cada).
  const SONS = [
    { id: 'chuva', rotulo: 'Chuva', monta: (saida) => {
      const a = fonte('rosa'), b = fonte('gotas');
      liga(a, filtro('highpass', 350), filtro('lowpass', 6500), ganho(0.5), saida);
      liga(b, filtro('highpass', 1800), filtro('lowpass', 9000), ganho(0.32), saida);
      return [a, b];
    } },
    { id: 'oceano', rotulo: 'Oceano', monta: (saida) => {
      const a = fonte('marrom'), lp = filtro('lowpass', 520), g = ganho(0.5);
      liga(a, lp, g, saida);
      // duas ondas de ritmos diferentes: as ondas do mar nunca ficam iguais
      const o1 = onda(g.gain, 0.071, 0.29), o2 = onda(g.gain, 0.113, 0.13), o3 = onda(lp.frequency, 0.071, 280);
      return [a, o1, o2, o3];
    } },
    { id: 'floresta', rotulo: 'Floresta', monta: (saida) => {
      const v = fonte('rosa'), f = fonte('branco', 0.97), p = fonte('passaros');
      const bv = filtro('bandpass', 520, 0.6), gv = ganho(0.73);
      liga(v, bv, gv, saida);
      const gf = ganho(0.07);
      liga(f, filtro('highpass', 2600), filtro('lowpass', 7000), gf, saida);
      liga(p, ganho(1.15), saida);
      return [v, f, p, onda(gv.gain, 0.05, 0.36), onda(bv.frequency, 0.037, 160), onda(gf.gain, 0.23, 0.05)];
    } },
    { id: 'grilos', rotulo: 'Grilos', monta: (saida) => {
      const g = fonte('grilos'), v = fonte('marrom');
      liga(g, ganho(2.6), saida);
      liga(v, filtro('lowpass', 300), ganho(0.3), saida);
      return [g, v];
    } },
    { id: 'riacho', rotulo: 'Riacho', monta: (saida) => {
      const a = fonte('branco'), b = fonte('rosa', 1.03);
      const b1 = filtro('bandpass', 1700, 0.9), g1 = ganho(0.17);
      liga(a, b1, g1, saida);
      const g2 = ganho(0.66);
      liga(b, filtro('bandpass', 620, 0.8), g2, saida);
      return [a, b, onda(g1.gain, 0.61, 0.066), onda(b1.frequency, 1.3, 300), onda(g2.gain, 0.37, 0.23)];
    } },
    { id: 'lareira', rotulo: 'Lareira', monta: (saida) => {
      const r = fonte('marrom'), e = fonte('estalos');
      const gr = ganho(0.58);
      liga(r, filtro('lowpass', 260), gr, saida);
      liga(e, filtro('highpass', 1200), filtro('lowpass', 7000), ganho(0.52), saida);
      return [r, e, onda(gr.gain, 0.19, 0.14)];
    } },
    { id: 'ventilador', rotulo: 'Ventilador', monta: (saida) => {
      const a = fonte('rosa'), b = fonte('marrom');
      liga(a, filtro('lowpass', 1100), filtro('peaking', 180, 1.2), ganho(0.5), saida);
      liga(b, filtro('lowpass', 400), ganho(0.34), saida);
      return [a, b];
    } },
    { id: 'marrom', rotulo: 'Ruído marrom', monta: (saida) => {
      const a = fonte('marrom');
      liga(a, filtro('lowpass', 700), ganho(0.47), saida);
      return [a];
    } },
    { id: 'rosa', rotulo: 'Ruído rosa', monta: (saida) => {
      const a = fonte('rosa');
      liga(a, filtro('lowpass', 5000), ganho(0.47), saida);
      return [a];
    } },
  ];

  const VOL_PADRAO = 0.6;
  const volume = (id) => cfg.vol[id] ?? VOL_PADRAO;
  const liga1 = (s) => {
    if (!contexto() || tocando.has(s.id)) return;
    const g = AC.createGain();
    const agora = AC.currentTime;
    g.gain.setValueAtTime(0, agora);
    g.gain.linearRampToValueAtTime(volume(s.id) ** 2, agora + 3); // volume em curva: o meio da barra soa como meio
    g.connect(mestre);
    let nos = [];
    try { nos = s.monta(g); for (const n of nos) n.start(); } catch { g.disconnect(); return; }
    tocando.set(s.id, { g, nos });
  };
  const desliga1 = (id, seg = 1.5) => {
    const t = tocando.get(id);
    if (!t) return;
    tocando.delete(id);
    const agora = AC.currentTime;
    t.g.gain.cancelScheduledValues(agora);
    t.g.gain.setValueAtTime(t.g.gain.value, agora);
    t.g.gain.linearRampToValueAtTime(0, agora + seg);
    setTimeout(() => { for (const n of t.nos) { try { n.stop(); } catch { /* já parou */ } } t.g.disconnect(); }, seg * 1000 + 200);
  };

  // ---------- timer: rampa de 1 minuto até o silêncio, marcada no próprio áudio ----------
  let fimEm = 0, tFim = 0;
  const DESCE = 60;
  const marcaTimer = () => {
    clearTimeout(tFim);
    fimEm = 0;
    if (!AC) return;
    const agora = AC.currentTime;
    mestre.gain.cancelScheduledValues(agora);
    mestre.gain.setValueAtTime(1, agora);
    if (!cfg.min || !tocando.size) return;
    const seg = cfg.min * 60;
    mestre.gain.setValueAtTime(1, agora + seg - DESCE);
    mestre.gain.linearRampToValueAtTime(0, agora + seg);
    fimEm = Date.now() + seg * 1000;
    tFim = setTimeout(acabou, seg * 1000 + 500);
  };
  const acabou = () => {
    fimEm = 0;
    for (const id of [...tocando.keys()]) desliga1(id, 0.1);
    setTimeout(() => { if (!tocando.size && AC && AC.state === 'running') AC.suspend?.(); }, 1500);
    pinta();
  };
  // Se o relógio do JavaScript dormiu com a tela apagada, confere ao voltar.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && fimEm && Date.now() > fimEm) acabou(); pinta(); });

  // ---------- tela ----------
  const lista = $('#lista-sons'), falta = $('#timer-falta');
  const linhas = {};
  for (const s of SONS) {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chave chave--som';
    b.textContent = s.rotulo;
    b.setAttribute('aria-pressed', 'false');
    const r = document.createElement('input');
    r.type = 'range';
    r.min = '5'; r.max = '100'; r.step = '1';
    r.value = String(Math.round(volume(s.id) * 100));
    r.setAttribute('aria-label', `Volume: ${s.rotulo}`);
    // A linha inteira liga e desliga; só a barra de volume fica de fora.
    li.addEventListener('click', (e) => {
      if (e.target === r) return;
      if (tocando.has(s.id)) desliga1(s.id); else liga1(s);
      marcaTimer();
      pinta();
    });
    r.addEventListener('input', () => {
      cfg.vol[s.id] = +r.value / 100;
      const t = tocando.get(s.id);
      if (t) t.g.gain.setTargetAtTime(cfg.vol[s.id] ** 2, AC.currentTime, 0.1);
    });
    r.addEventListener('change', salva);
    li.append(b, r);
    lista.append(li);
    linhas[s.id] = { b, li };
  }
  const botoesTimer = [...document.querySelectorAll('#timer [data-min]')];
  for (const b of botoesTimer) b.addEventListener('click', () => { cfg.min = +b.dataset.min; salva(); marcaTimer(); pinta(); });
  let tPinta = 0;
  const pinta = () => {
    for (const s of SONS) { const on = tocando.has(s.id); linhas[s.id].b.setAttribute('aria-pressed', String(on)); linhas[s.id].li.classList.toggle('on', on); }
    for (const b of botoesTimer) b.setAttribute('aria-pressed', String(+b.dataset.min === cfg.min));
    clearTimeout(tPinta);
    if (fimEm && tocando.size) {
      const m = Math.max(1, Math.ceil((fimEm - Date.now()) / 60000));
      falta.textContent = `Desliga em ${m} min.`;
      if (document.visibilityState === 'visible') tPinta = setTimeout(pinta, 15000);
    } else falta.textContent = tocando.size ? 'Toca até você desligar.' : '';
  };
  pinta();

  window.__insoniaSons = {
    get tocando() { return [...tocando.keys()]; }, get fimEm() { return fimEm; }, sons: SONS.map((s) => s.id),
    // usados pela aba Cenários para ligar o som que combina com cada lugar
    liga: (id) => { const s = SONS.find((x) => x.id === id); if (s) { liga1(s); marcaTimer(); pinta(); } },
    desliga: (id) => { if (tocando.has(id)) { desliga1(id); marcaTimer(); pinta(); } },
  };
})();
