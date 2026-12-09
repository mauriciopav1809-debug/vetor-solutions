/* Insônia — o jogo que você ganha quando para de jogar.
   Três partes, cada uma tirada de uma técnica estudada pela ciência do sono:
   1. respirar  — respiração lenta guiada (de 11 para 6 por minuto, soltando o ar por mais tempo);
   2. corpo     — soltar o corpo parte por parte (relaxamento muscular / varredura corporal);
   3. imagens   — "embaralhamento cognitivo": coisas soltas e neutras para imaginar, uma a cada 8 s.
   Não há pontos, erro, pressa nem tela de fim. Parar de tocar é o sinal de que deu certo:
   o jogo vai baixando a voz e o som sozinho, e solta a tela para o aparelho apagar. */
(() => {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const Q = new URLSearchParams(location.search);
  // ?vel=30 acelera o tempo do jogo (só para testar).
  const VEL = Math.max(1, Math.min(120, +Q.get('vel') || 1));

  // ---------- preferências ----------
  const CHAVE = 'insonia:v1';
  const cfg = { som: true, voz: true };
  try { Object.assign(cfg, JSON.parse(localStorage.getItem(CHAVE) || '{}')); } catch { /* sem armazenamento */ }
  const salva = () => { try { localStorage.setItem(CHAVE, JSON.stringify({ som: cfg.som, voz: cfg.voz })); } catch { /* idem */ } };

  // ---------- durações (segundos de jogo) ----------
  const RITMO_INI = 11;         // respirações por minuto no começo
  const RITMO_FIM = 6;          // e no fim
  const DESCIDA = 210;          // tempo para ir de um ao outro
  const INSPIRA = 0.4;          // 40% do ciclo inspirando, 60% soltando
  const N_JANELAS = 30;         // luzes da cidade: uma se apaga a cada respiração
  const PARTES = ['os pés', 'as pernas', 'o quadril', 'a barriga', 'as mãos e os braços', 'os ombros', 'o rosto e a mandíbula', 'os olhos e a testa'];
  const RESP_POR_PARTE = 2;
  const PASSO_PALAVRA = 8;      // uma imagem a cada 8 s
  const PASSO_LENTO = 15;       // espaçando até 15 s enquanto silencia
  const SEM_TOQUE = 75;         // sem toque por esse tempo: começa a silenciar
  const SEM_TOQUE_NUNCA = 600;  // quem nunca tocou ouve as imagens por 10 min
  const SOME_VOZ = 240;         // a voz some em 4 min
  const SOME_MAR = 420;         // o mar some em 7 min
  const TETO = 2400;            // 40 min de imagens, no máximo

  // ---------- imagens: coisas concretas, neutras, fáceis de ver e sem ligação entre si ----------
  const IMAGENS = ('a maçã|a escada|a bicicleta|a janela|a colher|a nuvem|o sapato|a árvore|o livro|a ponte|a chave|o barco|a cadeira|o girassol|a montanha|a caneca|o guarda-chuva|o tapete|o lápis|o violão|o farol|o balão|a cesta|a pedra|o rio|a folha|o banco de praça|a vela|o pão|a laranja|o peixe|o pássaro|a borboleta|a tartaruga|o cavalo|a ovelha|a vaca|o coelho|o pato|o gato|o elefante|a girafa|a baleia|o golfinho|a coruja|a joaninha|o caracol|a estrela|a lua|a chuva|a neve|a areia|a concha|a onda|a ilha|o lago|a cachoeira|a floresta|o jardim|a rosa|a margarida|o cacto|o bambu|o coqueiro|o pinheiro|a grama|o musgo|o cogumelo|o abacaxi|a banana|a uva|a melancia|o morango|o limão|a cenoura|o milho|o tomate|a abóbora|o bolo|o mel|o chapéu|o cachecol|a luva|a meia|o casaco|o botão|o novelo de lã|o cobertor|a almofada|a rede|a cortina|a lanterna|o espelho|o quadro|o vaso|a prateleira|a gaveta|a porta|o portão|o telhado|a chaminé|o tijolo|o muro|a cerca|o escorregador|o balanço|a gangorra|a pipa|a bola|o pião|o dominó|o quebra-cabeça|o trem|o vagão|o trilho|a estação|o trator|a carroça|a canoa|o remo|a âncora|o cais|o túnel|a estrada|a placa|o poste|a praça|o coreto|a fonte|a estátua|o sino|a torre|o castelo|o moinho|o celeiro|o ninho|a pena|o coral|a alga|a estrela-do-mar|o caranguejo|o polvo|o cavalo-marinho|o tambor|a flauta|o piano|a sanfona|o pandeiro|o apito|o toca-discos|o envelope|o selo|o carimbo|o caderno|a borracha|a régua|o giz|a lousa|a mochila|a mala|o baú|a caixa|o barbante|o laço|a fita|a panela|a chaleira|a jarra|o copo|o prato|a peneira|o fogão a lenha|a esponja|o sabão|o balde|a vassoura|o regador|a pá|o carrinho de mão|a mangueira|a toalha|o pente|a escova|a banheira|o pijama|o chinelo|a bota|o cinto|o anel|o colar|o cabide|a tábua|o pincel|a tela|o cavalete|a argila|o tear|o mapa|a bússola|o globo|a luneta|o binóculo|a barraca|o cantil|a trilha|a caverna|a colina|o vale|o campo|o pasto|a horta|o pomar|o vinhedo|a lavanda|o trigo|o espantalho|o catavento|o balão de ar quente|o planador|o arco-íris|a neblina|o orvalho|o iglu|o trenó|o pinguim|a foca|a raposa|o esquilo|o castor|a lhama|o camelo|o canguru|o coala|o panda|o tucano|a arara|o beija-flor|o pavão|o cisne|a garça|o flamingo|o pelicano|a gaivota|o veleiro|a jangada|o guarda-sol|a cadeira de balanço|o banquinho|a varanda|o quintal|a calçada|o degrau|o corrimão|a claraboia|o sótão|a estante|o abajur|a moldura|o tapete de retalhos|a colcha|o bule|a xícara|o pires|a bandeja|o cesto de vime|o pote de barro|a moringa|o pilão|a gamela|o samburá|o lampião|o cata-vento de papel|a rolha|o funil|a balança|o ábaco|o metrônomo|a ampulheta|o caleidoscópio|o cubo|a esfera|o cone|o novelo|o carretel|o dedal|a renda|o bordado|a pinha|a bolota|a semente|o broto|a raiz|o tronco|o galho|a casca|a clareira|a duna|o oásis|o penhasco|a enseada|o recife|a restinga|o mangue|a lagoa|o brejo|o riacho|a nascente|a ponte de corda|o mirante|a porteira|o curral|o paiol|a tulha|o monjolo|a roda-d\'água').split('|');

  // ---------- estado ----------
  let estado = 'inicio';        // inicio | preparo | ciencia | respirar | corpo | imagens | fim
  let T = 0;                    // tempo de jogo, em segundos
  let t0 = 0;                   // T em que a parte atual começou
  let antes = 0;
  // respiração
  const R = { ini: 0, per: 60 / RITMO_INI, n: 0, base: 0, nivel: 0, inspira: true, f: 0 };
  let dedo = false, tocou = false, somaIn = 0, somaEx = 0;
  const dedos = new Set();
  let preto = false;
  let apagadas = 0, estrelas = 0, estrelasSomem = 0;
  // corpo
  let parte = -1, respNaParte = 0, falouParte = false;
  // imagens
  let fila = [], proxPalavra = 0, ultimoToque = 0, tocouNasImagens = false, deriva = -1, ganhoVoz = 1, ganhoMar = 1;

  // ---------- telas ----------
  const el = {
    cena: $('#cena'), inicio: $('#inicio'), preparo: $('#preparo'), ciencia: $('#ciencia'), sessao: $('#sessao'),
    rotulo: $('#rotulo'), fala: $('#fala'), palavra: $('#palavra'), acordou: $('#acordou'),
    som: $('#op-som'), voz: $('#op-voz'), pular: $('#pular'),
  };
  const mostra = (nome) => {
    for (const k of ['inicio', 'preparo', 'ciencia', 'sessao']) el[k].hidden = k !== nome;
  };
  let tFala = 0;
  const texto = (alvo, s, dura = 0) => {
    alvo.classList.remove('vis');
    clearTimeout(alvo._t);
    if (!s) return;
    alvo._t = setTimeout(() => {
      alvo.textContent = s;
      alvo.classList.add('vis');
      if (dura) alvo._t = setTimeout(() => alvo.classList.remove('vis'), dura * 1000 / VEL);
    }, alvo.textContent && alvo.textContent !== s ? 700 / Math.min(VEL, 8) : 0);
  };

  // ---------- som: o mar é ruído marrom que sobe e desce com a respiração ----------
  let AC = null, gMar = null, gMestre = null, filtro = null;
  const ligaSom = () => {
    if (!cfg.som) return;
    if (AC) { AC.resume?.(); return; }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    // No iPhone, faz o som tocar mesmo com a chave lateral no silencioso.
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* sem suporte */ }
    AC = new Ctx();
    const n = Math.floor(AC.sampleRate * 9);
    const buf = AC.createBuffer(1, n, AC.sampleRate);
    const d = buf.getChannelData(0);
    let ult = 0;
    for (let i = 0; i < n; i++) { ult = (ult + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = ult * 3.5; }
    // Emenda o fim no começo para a repetição não estalar.
    const emenda = Math.floor(AC.sampleRate * 0.5);
    for (let i = 0; i < emenda; i++) { const k = i / emenda; d[n - emenda + i] = d[n - emenda + i] * (1 - k) + d[i] * k; }
    const fonte = AC.createBufferSource();
    fonte.buffer = buf;
    fonte.loop = true;
    fonte.loopStart = 0.5; // o fim foi emendado no trecho que termina aqui
    fonte.loopEnd = buf.duration;
    filtro = AC.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.value = 400;
    gMar = AC.createGain();
    gMar.gain.value = 0.2;
    gMestre = AC.createGain();
    gMestre.gain.value = 0;
    fonte.connect(filtro).connect(gMar).connect(gMestre).connect(AC.destination);
    fonte.start();
  };
  const volumeMar = (v, seg) => {
    if (!AC) return;
    const agora = AC.currentTime;
    gMestre.gain.cancelScheduledValues(agora);
    gMestre.gain.setValueAtTime(gMestre.gain.value, agora);
    gMestre.gain.linearRampToValueAtTime(cfg.som ? v : 0, agora + Math.max(0.05, seg / VEL));
  };

  // ---------- voz: a do próprio aparelho, só se houver uma em português ----------
  let voz = null;
  const escolheVoz = () => {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices();
    const br = vs.filter((v) => /^pt[-_]BR/i.test(v.lang));
    const pt = vs.filter((v) => /^pt/i.test(v.lang));
    const pref = (l) => l.find((v) => /luciana|francisca|thalita|google/i.test(v.name)) || l.find((v) => v.localService) || l[0];
    voz = pref(br) || pref(pt) || null;
    el.voz.hidden = !voz;
  };
  if ('speechSynthesis' in window) {
    escolheVoz();
    speechSynthesis.addEventListener?.('voiceschanged', escolheVoz);
  } else el.voz.hidden = true;
  let calouEm = -1e9, vezFala = 0, filaFala = 0, ultimaFala = 0;
  const fala1 = (s, vol) => {
    const u = new SpeechSynthesisUtterance(s);
    u.voice = voz;
    u.lang = voz.lang.replace('_', '-');
    u.rate = 0.8;
    u.pitch = 0.9;
    u.volume = Math.min(1, 0.6 * vol);
    u.onend = u.onerror = () => { filaFala = Math.max(0, filaFala - 1); };
    filaFala++;
    ultimaFala = performance.now();
    speechSynthesis.speak(u);
  };
  // solta = uma imagem da terceira parte: se a voz ainda está ocupada, ela é pulada, nunca empilhada.
  const diz = (s, vol = 1, solta = false) => {
    if (!cfg.voz || !voz || vol <= 0.02) return;
    const vez = vezFala;
    const fala = () => {
      if (vez !== vezFala) return; // a sessão mudou de parte ou acabou antes de a fala sair
      try {
        if (solta && filaFala > 0) {
          if (performance.now() - ultimaFala < 25000) return;
          speechSynthesis.cancel(); // a voz travou: destrava e segue
          filaFala = 0;
        }
        // Frases curtas, uma por vez: há navegador que corta falas longas no meio.
        const frases = solta ? [s] : (s.match(/[^.!?]+[.!?]*/g) || [s]).map((f) => f.trim()).filter(Boolean);
        for (const f of frases) fala1(f, vol);
      } catch { /* sem voz, segue só com o texto */ }
    };
    // Alguns navegadores engolem uma fala pedida logo depois de um cancelamento.
    if (performance.now() - calouEm < 200) setTimeout(fala, 220); else fala();
  };
  const calaVoz = () => { vezFala++; filaFala = 0; calouEm = performance.now(); try { speechSynthesis.cancel(); } catch { /* idem */ } };

  // ---------- tela acesa enquanto o jogo roda; solta no fim para o aparelho apagar ----------
  let trava = null;
  const prende = async () => {
    try {
      if (trava || !navigator.wakeLock) return;
      const w = await navigator.wakeLock.request('screen');
      if (!emSessao() || trava) { w.release(); return; } // saiu antes de a trava chegar
      trava = w;
      w.addEventListener('release', () => { if (trava === w) trava = null; });
    } catch { /* sem suporte */ }
  };
  const solta = () => { try { trava?.release(); } catch { /* idem */ } trava = null; };
  const emSessao = () => estado === 'respirar' || estado === 'corpo' || estado === 'imagens';
  let saiuEm = 0;
  const dormeSom = () => setTimeout(() => { if (!emSessao() && AC && AC.state === 'running') AC.suspend?.(); }, 2500);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (!emSessao()) return;
      // Voltou muito depois (a tela bloqueou, atendeu o telefone): fica em silêncio, sem susto.
      if (saiuEm && Date.now() - saiuEm > 90000) { vai('fim'); return; }
      prende();
      AC?.resume?.();
    } else {
      // Tela bloqueada ou outro app na frente: o jogo para onde está, em silêncio.
      saiuEm = Date.now();
      calaVoz();
      dedos.clear();
      dedo = false;
      if (AC && AC.state === 'running') AC.suspend?.();
    }
  });

  // ---------- a cena: cidade à beira-mar, à noite ----------
  const cx = el.cena.getContext('2d');
  let LW = 96, LH = 200, PX = 4, horizonte = 0, mareAlta = 0, mareBaixa = 0;
  let predios = [], janelas = [], ceu = [], lua = { x: 0, y: 0 }, gato = null;
  const sorteio = (semente) => { let s = semente >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
  const mede = () => {
    const w = innerWidth, h = innerHeight;
    PX = Math.max(2, Math.round(Math.min(w / 96, h / 150)));
    LW = Math.ceil(w / PX);
    LH = Math.ceil(h / PX);
    el.cena.width = LW;
    el.cena.height = LH;
    el.cena.style.width = `${LW * PX}px`;
    el.cena.style.height = `${LH * PX}px`;
    montaCena();
  };
  const montaCena = () => {
    const r = sorteio(11);
    horizonte = Math.round(LH * 0.64);
    mareAlta = Math.round(LH * 0.7);
    mareBaixa = Math.round(LH * 0.86);
    predios = [];
    const todas = [];
    let x = 1 + Math.floor(r() * 3);
    while (x < LW - 8) {
      const w = 9 + Math.floor(r() * 3) * 4;
      const h = 13 + Math.floor(r() * 5) * 5;
      if (x + w > LW - 1) break;
      const cols = Math.floor((w - 1) / 4), lins = Math.floor((h - 3) / 5);
      for (let l = 0; l < lins; l++) for (let c = 0; c < cols; c++) todas.push({ x: x + 2 + c * 4, y: horizonte - h + 3 + l * 5, k: r() });
      predios.push({ x, w, h });
      x += w + 1 + Math.floor(r() * 3);
    }
    // Só N_JANELAS ficam acesas; a ordem em que se apagam é fixa.
    janelas = todas.sort((a, b) => a.k - b.k).slice(0, N_JANELAS);
    lua = { x: Math.round(LW * 0.76), y: Math.round(LH * 0.06) };
    const alto = Math.max(...predios.map((p) => p.h));
    ceu = [];
    const rc = sorteio(5);
    for (let i = 0; i < 60; i++) {
      const s = { x: 2 + Math.floor(rc() * (LW - 4)), y: 4 + Math.floor(rc() * (horizonte - alto - 10)) };
      if (Math.abs(s.x - lua.x) < 9 && Math.abs(s.y - lua.y) < 9) continue;
      ceu.push(s);
    }
    // O gato da Vetor dorme no telhado do prédio mais alto.
    const pa = predios.find((p) => p.h === alto) || predios[0];
    gato = pa ? { x: pa.x + Math.max(1, Math.floor((pa.w - 8) / 2)), y: horizonte - pa.h - 4 } : null;
  };
  const GATO = ['.K...K..', '.KKKKK..', 'KKKKKKKK', 'KKKKKKKK'];
  const LUA = ['..XXX..', '.XXX...', 'XXX....', 'XXX....', 'XXX....', '.XXX...', '..XXX..'];
  const ret = (cor, x, y, w, h) => { cx.fillStyle = cor; cx.fillRect(x, y, w, h); };
  const mistura = (a, b, k) => {
    const p = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
    const c = [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * k));
    return `rgb(${c[0]},${c[1]},${c[2]})`;
  };
  const desenha = () => {
    ret('#000', 0, 0, LW, LH);
    if (estado === 'fim' || (estado === 'imagens' && T - t0 > 24)) return;
    const emJogo = emSessao();
    const nivel = emJogo ? R.nivel : 0.5 + 0.5 * Math.sin(performance.now() / 4200);
    // estrelas: no início já há algumas; as outras você acende respirando junto
    const acesas = estado === 'inicio' || estado === 'preparo' || estado === 'ciencia' ? 14 : Math.max(0, estrelas - estrelasSomem);
    for (let i = 0; i < Math.min(acesas, ceu.length); i++) ret('#6a4424', ceu[i].x, ceu[i].y, 1, 1);
    // lua
    const corLua = dedo && estado === 'respirar' ? '#b87a40' : '#8a5a30';
    LUA.forEach((l, j) => [...l].forEach((c, i) => { if (c === 'X') ret(corLua, lua.x + i, lua.y + j, 1, 1); }));
    // prédios e janelas
    for (const p of predios) ret('#0d0705', p.x, horizonte - p.h, p.w, p.h);
    janelas.forEach((j, i) => {
      const k = !emJogo ? 1 : i < apagadas - 1 ? 0 : i === apagadas - 1 ? Math.max(0, 1 - R.f * 3) : 1;
      ret(mistura('#160b05', '#9a5216', k), j.x, j.y, 2, 3);
    });
    if (gato) GATO.forEach((l, j) => [...l].forEach((c, i) => { if (c === 'K') ret('#1c110a', gato.x + i, gato.y + j, 1, 1); }));
    // areia e mar: a maré sobe quando você inspira e desce quando solta o ar
    ret('#060302', 0, horizonte, LW, LH - horizonte);
    const y = Math.round(mareBaixa - nivel * (mareBaixa - mareAlta));
    ret('#0e0705', 0, y, LW, LH - y);
    ret('#4a2410', 0, y, LW, 1);
    for (let i = 0; i < LW; i += 6) ret('#2a150a', (i + Math.round(nivel * 4)) % LW, y + 2, 3, 1);
    for (let j = y + 4; j < LH; j += 3) ret('#22120a', lua.x + 1 + ((j % 2) ? 1 : 0), j, 3, 1);
  };
  // toque registrado: um quadradinho que se abre e some, bem fraco
  const onda = (x, y) => {
    const o = document.createElement('i');
    o.className = 'onda';
    o.style.left = `${x}px`;
    o.style.top = `${y}px`;
    el.sessao.append(o);
    setTimeout(() => o.remove(), 1300);
  };

  // ---------- respiração ----------
  const suave = (x) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, x)));
  const ritmo = () => RITMO_INI - (RITMO_INI - RITMO_FIM) * Math.min(1, (T - R.base) / DESCIDA);
  const comecaRespiracao = () => { R.base = T; R.ini = T; R.n = 0; R.per = 60 / RITMO_INI; somaIn = somaEx = 0; tocou = false; };
  const respira = (dt) => {
    let f = (T - R.ini) / R.per;
    while (f >= 1) {
      fimDaRespiracao();
      R.ini += R.per;
      R.n++;
      R.per = 60 / ritmo();
      somaIn = somaEx = 0;
      tocou = dedo;
      f = (T - R.ini) / R.per;
    }
    const era = R.inspira;
    R.f = f;
    R.inspira = f < INSPIRA;
    R.nivel = R.inspira ? suave(f / INSPIRA) : 1 - suave((f - INSPIRA) / (1 - INSPIRA));
    if (R.inspira) { if (dedo) somaIn += dt; } else if (!dedo) somaEx += dt;
    if (era && !R.inspira) viraExpiracao();
    if (AC && gMar) {
      const agora = AC.currentTime;
      gMar.gain.setTargetAtTime(0.22 + 0.78 * R.nivel, agora, 0.2);
      filtro.frequency.setTargetAtTime(280 + 620 * R.nivel, agora, 0.2);
    }
  };
  const fimDaRespiracao = () => {
    if (estado === 'respirar') {
      const junto = tocou && (somaIn / (R.per * INSPIRA) + somaEx / (R.per * (1 - INSPIRA))) / 2 >= 0.6;
      if (junto) estrelas = Math.min(ceu.length, estrelas + 2);
      apagadas++;
      if (apagadas >= janelas.length) vai('corpo');
    } else if (estado === 'corpo') {
      respNaParte++;
      if (parte >= 0) estrelasSomem = Math.min(estrelas, Math.ceil(estrelas * (parte * RESP_POR_PARTE + respNaParte) / (PARTES.length * RESP_POR_PARTE)));
      if (respNaParte >= (parte < 0 ? 1 : RESP_POR_PARTE)) {
        parte++;
        respNaParte = 0;
        falouParte = false;
        if (parte >= PARTES.length) vai('imagens');
      }
    }
  };
  const viraExpiracao = () => {
    if (estado === 'corpo' && parte >= 0 && parte < PARTES.length && !falouParte) {
      falouParte = true;
      const s = `Solte ${PARTES[parte]}.`;
      texto(el.fala, s, R.per * RESP_POR_PARTE - 3);
      diz(s);
    }
  };

  // ---------- partes ----------
  const embaralha = (l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const vai = (novo) => {
    estado = novo;
    t0 = T;
    el.acordou.hidden = true;
    el.sessao.classList.toggle('escuro', novo === 'imagens' || novo === 'fim');
    el.sessao.classList.toggle('sem-voz', !cfg.voz || !voz);
    el.sessao.classList.toggle('fim', novo === 'fim');
    texto(el.rotulo, '');
    texto(el.palavra, '');
    if (novo === 'respirar') {
      apagadas = 0; estrelas = 0; estrelasSomem = 0;
      el.cena.classList.remove('some', 'fundo');
      el.pular.hidden = false;
      comecaRespiracao();
      const s = 'Segure o dedo na tela enquanto o mar sobe. Solte quando ele descer.';
      texto(el.fala, `${s} Respire leve, sem forçar.`, 26);
      diz('Inspire quando o mar subir. Solte o ar quando ele descer. Respire leve, sem forçar.');
      volumeMar(0.5, 8);
    } else if (novo === 'corpo') {
      parte = -1; respNaParte = 0; falouParte = false;
      apagadas = janelas.length;
      const s = 'A cidade apagou. Agora, a cada vez que soltar o ar, deixe uma parte do corpo pesar.';
      texto(el.fala, s, R.per - 1);
      diz(s);
    } else if (novo === 'imagens') {
      fila = embaralha(IMAGENS);
      tocouNasImagens = false;
      ultimoToque = T;
      deriva = -1;
      ganhoVoz = ganhoMar = 1;
      el.cena.classList.add('some');
      el.pular.hidden = true;
      const s = 'Feche os olhos. Vou dizer coisas soltas. Veja cada uma por um instante e deixe ir. Se quiser, toque na tela a cada imagem que enxergar. Não tente dormir.';
      texto(el.fala, s, 22);
      diz(s);
      proxPalavra = T + 24;
      volumeMar(0.4, 20);
    } else if (novo === 'fim') {
      calaVoz();
      texto(el.fala, '');
      volumeMar(0, 2);
      solta();
      dormeSom();
    }
  };
  const imagens = (dt) => {
    const semToque = T - ultimoToque;
    if (deriva < 0 && ganhoVoz < 1) ganhoVoz = Math.min(1, ganhoVoz + dt / 40);
    const limite = tocouNasImagens ? SEM_TOQUE : SEM_TOQUE_NUNCA;
    if (deriva < 0 && (semToque > limite || T - t0 > TETO)) deriva = T;
    if (deriva >= 0) {
      const d = T - deriva;
      ganhoVoz = Math.max(0, 1 - d / SOME_VOZ);
      const mar = Math.max(0, 1 - d / SOME_MAR);
      if (Math.abs(mar - ganhoMar) > 0.02) { ganhoMar = mar; volumeMar(0.4 * mar, 3); }
      if (d >= SOME_MAR) { vai('fim'); return; }
    }
    if (T >= proxPalavra) {
      const passo = deriva < 0 ? PASSO_PALAVRA : PASSO_PALAVRA + (PASSO_LENTO - PASSO_PALAVRA) * Math.min(1, (T - deriva) / SOME_VOZ);
      proxPalavra = T + passo;
      if (ganhoVoz > 0.02) {
        if (!fila.length) fila = embaralha(IMAGENS);
        const p = fila.pop();
        el.palavra.style.opacity = '';
        if (ganhoVoz < 1) el.palavra.style.filter = `brightness(${0.35 + 0.65 * ganhoVoz})`; else el.palavra.style.filter = '';
        texto(el.palavra, p, Math.min(5, passo - 2.5));
        // Abaixo disso a voz se cala: nem todo aparelho respeita o volume da fala.
        if (ganhoVoz >= 0.3) diz(p, ganhoVoz, true);
      }
    }
  };
  const toqueNasImagens = (e) => {
    tocouNasImagens = true;
    ultimoToque = T;
    onda(e.clientX, e.clientY);
    if (deriva >= 0) {
      // Ainda acordado (ou a mão esbarrou): volta bem devagar, sem aviso e sem susto.
      deriva = -1;
      ganhoMar = 1;
      volumeMar(0.4, 25);
      proxPalavra = Math.min(proxPalavra, T + 6);
    }
  };

  // ---------- laço ----------
  const quadro = (ts) => {
    const dt = Math.min(1, (ts - antes) / 1000) * VEL;
    antes = ts;
    if (estado === 'respirar' || estado === 'corpo' || estado === 'imagens') {
      T += dt;
      respira(dt);
      if (estado === 'respirar') {
        // "inspire / solte" só nas primeiras respirações; depois o mar basta
        if (R.n < 8) { const s = R.inspira ? 'inspire' : 'solte'; if (el.rotulo.textContent !== s || !el.rotulo.classList.contains('vis')) { el.rotulo.textContent = s; el.rotulo.classList.add('vis'); } } else el.rotulo.classList.remove('vis');
      } else if (estado === 'imagens') imagens(dt);
    }
    // No fim a tela fica preta e parada: pinta uma vez só.
    if (estado !== 'fim') { desenha(); preto = false; } else if (!preto) { desenha(); preto = true; }
    requestAnimationFrame(quadro);
  };

  // ---------- comandos ----------
  const marca = () => {
    el.som.setAttribute('aria-pressed', String(cfg.som));
    el.voz.setAttribute('aria-pressed', String(cfg.voz));
  };
  el.som.addEventListener('click', () => { cfg.som = !cfg.som; salva(); marca(); });
  el.voz.addEventListener('click', () => { cfg.voz = !cfg.voz; salva(); marca(); });
  $('#comecar').addEventListener('click', () => { escolheVoz(); estado = 'preparo'; mostra('preparo'); el.cena.classList.add('fundo'); });
  $('#volta-preparo').addEventListener('click', () => { estado = 'inicio'; mostra('inicio'); el.cena.classList.remove('fundo'); });
  $('#abre-ciencia').addEventListener('click', () => { estado = 'ciencia'; mostra('ciencia'); el.ciencia.scrollTop = 0; });
  $('#fecha-ciencia').addEventListener('click', () => { estado = 'inicio'; mostra('inicio'); });
  $('#deitei').addEventListener('click', () => {
    // Este toque é o que libera som, voz e tela acesa no celular.
    escolheVoz();
    ligaSom();
    mostra('sessao');
    T = 0;
    vai('respirar');
    prende();
  });
  const paraTudo = () => {
    calaVoz();
    volumeMar(0, 1.5);
    solta();
    estado = 'inicio';
    dedos.clear();
    dedo = false;
    dormeSom();
    for (const a of [el.rotulo, el.fala, el.palavra]) texto(a, '');
    el.cena.classList.remove('some', 'fundo');
    mostra('inicio');
  };
  $('#sair').addEventListener('click', paraTudo);
  $('#encerrar').addEventListener('click', paraTudo);
  el.pular.addEventListener('click', () => {
    calaVoz();
    texto(el.fala, '');
    if (estado === 'respirar') { const f = (T - R.ini) / R.per; R.base = T - DESCIDA; R.per = 60 / RITMO_FIM; R.ini = T - f * R.per; estrelas = Math.max(estrelas, 8); vai('corpo'); }
    else if (estado === 'corpo') vai('imagens');
  });
  $('#mais-imagens').addEventListener('click', () => {
    ligaSom();
    comecaRespiracao();
    R.base = T - DESCIDA;
    R.per = 60 / RITMO_FIM;
    vai('imagens');
    prende();
    t0 = T - 30; // a cidade já sumiu
    calaVoz();
    texto(el.fala, '');
    proxPalavra = T + 5;
  });
  el.sessao.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    if (emSessao() && AC && AC.state !== 'running') AC.resume?.();
    if (estado === 'respirar') { dedos.add(e.pointerId); dedo = true; tocou = true; }
    else if (estado === 'imagens') toqueNasImagens(e);
    else if (estado === 'fim') {
      // Acordou no meio da noite: oferece voltar às imagens; se nada for tocado, some de novo.
      el.acordou.hidden = false;
      clearTimeout(el.acordou._t);
      el.acordou._t = setTimeout(() => { el.acordou.hidden = true; }, 8000);
    }
  });
  const soltaDedo = (e) => { dedos.delete(e.pointerId); dedo = dedos.size > 0; };
  addEventListener('pointerup', soltaDedo);
  addEventListener('pointercancel', soltaDedo);
  addEventListener('blur', () => { dedos.clear(); dedo = false; });
  addEventListener('contextmenu', (e) => { if (estado !== 'ciencia') e.preventDefault(); });
  addEventListener('resize', mede);
  addEventListener('pagehide', () => { calaVoz(); });

  marca();
  mede();
  mostra('inicio');
  requestAnimationFrame((ts) => { antes = ts; requestAnimationFrame(quadro); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});

  // Para os testes automáticos.
  window.__insonia = {
    get estado() { return estado; }, get T() { return T; }, get ritmo() { return 60 / R.per; }, get nivel() { return R.nivel; },
    get apagadas() { return apagadas; }, get estrelas() { return estrelas; }, get parte() { return parte; }, get deriva() { return deriva; },
    get ganhoVoz() { return ganhoVoz; }, get mestre() { return gMestre ? gMestre.gain.value : null; }, get trava() { return !!trava; },
    get voz() { return voz ? `${voz.name} (${voz.lang})` : null; }, get janelas() { return janelas.length; }, imagens: IMAGENS,
  };
})();
