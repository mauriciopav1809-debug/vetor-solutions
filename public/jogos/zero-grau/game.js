/* Zero Grau: restaurante de pinguins, numa estação, que viaja de cidade em cidade.
   Um arquivo só: regras, desenho em canvas 2D, loja e gravação no aparelho (localStorage). */
(function () {
'use strict';

const SAVE_KEY = 'vetor_trembao_v1';
const DEBUG = /[?&]debug/.test(location.search);
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ===================== Catálogo ===================== */
const UPS = {
  cook:   { tab: 'equipe', nome: 'Cozinheiro', base: [40, 220, 1100], desc: ['Assume a chapa e prepara os pratos sozinho.', 'Cozinha mais rápido.', 'Cozinha muito mais rápido.'] },
  busser: { tab: 'equipe', nome: 'Ajudante de salão', base: [90, 320], desc: ['Limpa as mesas e recolhe o dinheiro.', 'Anda e limpa em dobro.'] },
  host:   { tab: 'equipe', nome: 'Recepcionista', base: [120, 380], desc: ['Recebe quem chega e leva até a mesa.', 'Acomoda os clientes sem demora.'] },
  waiter: { tab: 'equipe', nome: 'Garçom', base: [180, 420, 1300], desc: ['Anota pedidos e serve as mesas.', 'Mais um garçom no salão.', 'Terceiro garçom no salão.'] },
  dish:   { tab: 'equipe', nome: 'Copeiro', hard: true, base: [110, 420], desc: ['Lava a louça na pia sozinho.', 'Lava a louça em dobro.'] },
  tables: { tab: 'melhorias', nome: 'Mesas', base: [30, 70, 220, 400, 750, 1400], desc: ['Mais uma mesa no salão.', 'Mais uma mesa no salão.', 'Amplia o salão e abre espaço para mais quatro mesas.', 'Mais uma mesa no salão.', 'Mais uma mesa no salão.', 'Mais uma mesa no salão.'], nomes: { 2: 'Ampliar o salão' } },
  menu:   { tab: 'melhorias', nome: 'Cardápio', base: [80, 240, 700, 2000, 5500, 14000], desc: 'Pratos melhores: cada cliente paga 50% a mais.' },
  shoes:  { tab: 'melhorias', nome: 'Tênis de corrida', base: [40, 140, 450, 1400, 4000], desc: 'Você anda 12% mais rápido.' },
  tray:   { tab: 'melhorias', nome: 'Bandeja', base: [60, 300, 1200], desc: 'Você carrega mais um prato por vez.' },
  sign:   { tab: 'melhorias', nome: 'Placa na plataforma', base: [100, 400, 1400, 4500], desc: 'Atrai 30% mais clientes.' },
  lounge: { tab: 'melhorias', nome: 'Música ambiente', base: [120, 500, 1800], desc: 'Os clientes esperam 20% a mais.' },
};
/* Itens especiais: valem para sempre e têm níveis. O preço não muda de cidade para cidade: quem vai mais longe na linha ganha mais e compra níveis mais altos.
   [id, nome, preço do 1º nível, multiplicador do preço por nível, nível máximo, efeito por nível] */
const DECOR = [
  ['plantas', 'Vasos de planta', 2000, 5, 5, 'Os clientes esperam 10% a mais.'],
  ['tapete', 'Tapete', 3000, 5, 5, 'Você anda 6% mais rápido.'],
  ['toalhas', 'Toalhas xadrez', 4000, 4, Infinity, 'Os clientes pagam 20% a mais.'],
  ['quadros', 'Quadros na parede', 5000, 6, 3, 'Atendimento nota máxima rende 1 estrela a mais.'],
  ['flores', 'Flores nas mesas', 6000, 3, Infinity, 'Mais 40% de gorjeta.'],
  ['luzes', 'Varal de luzes', 8000, 5, 5, 'Atrai 12% mais clientes.'],
  ['relogio', 'Relógio da estação', 12000, 5, 5, 'O dia dura 8 segundos a mais.'],
  ['vitrola', 'Vitrola', 15000, 5, 4, 'Os clientes comem 15% mais rápido e a mesa gira.'],
  ['cortinas', 'Cortinas', 20000, 5, 5, 'A equipe do salão trabalha 15% mais rápido.'],
  ['piso', 'Piso de ladrilho', 25000, 5, 4, 'Suas tarefas ficam 15% mais rápidas.'],
  ['aquario', 'Aquário', 30000, 3, Infinity, 'Bônus do dia sem perdas: mais 10% do faturamento.'],
  ['lustres', 'Lustres', 60000, 40, Infinity, 'Os clientes pagam o dobro.'],
];
/* títulos conforme o tamanho da equipe (salão + filiais) */
const TITULOS = [[0, 'Dono de lanchonete'], [1, 'Gerente de salão'], [15, 'Gerente regional'], [150, 'Diretor da linha'], [1500, 'Magnata dos trilhos'], [15000, 'Barão do gelo'], [150000, 'Imperador polar'], [500000, 'Super ultra max gerente galáctico']];
const PERKS = {
  fama:    { nome: 'Fama da casa', desc: () => 'Os clientes pagam 20% a mais, para sempre.', max: Infinity, cost: l => 1 + l },
  bagagem: { nome: 'Caixa de viagem', desc: () => 'Você chega a cada estação com um dinheiro extra.', max: Infinity, cost: l => 1 + Math.floor(l / 2) },
  equipe:  { nome: 'Equipe fiel', desc: l => ['O cozinheiro viaja com você.', 'O ajudante de salão também viaja.', 'A recepcionista também viaja.', 'Cozinheiro, ajudante e recepcionista viajam com você.'][l], max: 3, cost: l => [3, 5, 8][l] },
  pe:      { nome: 'Pé ligeiro', desc: () => 'Você anda 4% mais rápido, para sempre.', max: 10, cost: l => 1 + l },
  calma:   { nome: 'Boa prosa', desc: () => 'Os clientes esperam 6% a mais, para sempre.', max: 10, cost: l => 1 + l },
};
const MODS = [
  { nome: 'Dia comum', desc: 'Movimento tranquilo para abrir a casa.' },
  { nome: 'Hora do rush', desc: 'Chega muito mais gente, e com menos paciência.', flow: 1.4, pat: .8 },
  { nome: 'Cidade turística', desc: 'Pagam 30% a mais e comem sem pressa.', pay: 1.3, eat: 1.5 },
  { nome: 'Dia de feira', desc: 'Gorjetas em dobro, mas a cozinha anda mais devagar.', tip: 2, cook: 1.25 },
  { nome: 'Cidade pacata', desc: 'Clientes pacientes e movimento menor.', pat: 1.3, flow: .85 },
  { nome: 'Festa na praça', desc: 'Movimento quase dobrado e gorjetas maiores. Segure o salão.', flow: 1.8, pat: .9, tip: 1.2 },
];
const NOME_A = ['Ribeirão', 'Córrego', 'Morro', 'Serra', 'Campo', 'Lagoa', 'Pedra', 'Vila', 'Porto', 'Monte', 'Barra', 'Várzea'];
const NOME_B = ['do Ipê', 'das Garças', 'da Neblina', 'do Café', 'das Jabuticabas', 'Dourado', 'da Lua', 'do Tropeiro', 'das Araucárias', 'Sereno', 'do Angico', 'da Cachoeira'];

function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function station(n) {
  if (n === 0) return { nome: 'Três Corações', mod: MODS[0], hue: 8 };
  const r = rng(n * 7919 + 13);
  const nome = NOME_A[Math.floor(r() * NOME_A.length)] + ' ' + NOME_B[Math.floor(r() * NOME_B.length)];
  return { nome, mod: MODS[1 + Math.floor(r() * (MODS.length - 1))], hue: Math.floor(r() * 360) };
}

/* ===================== Estado gravado ===================== */
function fresh() {
  return {
    v: 2, n: 0, day: 1, money: 0, stars: 0, served: 0, combo: 0, cm: 1, base: 0, baseS: 0, best: 0, bestS: 0, radio: 0, dc: {}, metas: [0, 0, 0], seen: 0,
    up: { cook: 0, busser: 0, host: 0, waiter: 0, dish: 0, tables: 0, menu: 0, shoes: 0, tray: 0, sign: 0, lounge: 0 },
    decor: {}, rede: 0, selos: 0, perks: { fama: 0, bagagem: 0, equipe: 0, pe: 0, calma: 0 },
    total: { served: 0, lost: 0, stars: 0 }, mute: false, started: false, hard: false,
  };
}
let S = fresh();
function load() {
  try {
    const j = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (!j || typeof j !== 'object') return;
    const d = fresh();
    const num = (v, f) => (typeof v === 'number' && isFinite(v) && v >= 0) ? Math.min(v, 1e300) : f;
    d.n = Math.floor(num(j.n, 0)); d.money = num(j.money, 0); d.stars = Math.floor(num(j.stars, 0)); d.served = Math.floor(num(j.served, 0));
    d.selos = Math.floor(num(j.selos, 0)); d.day = Math.max(1, Math.floor(num(j.day, 1))); d.mute = !!j.mute; d.started = !!j.started; d.hard = !!j.hard; d.rede = Math.min(Math.floor(num(j.rede, 0)), 9e15);
    for (const k in d.up) d.up[k] = clamp(Math.floor(num(j.up && j.up[k], 0)), 0, UPS[k].base.length);
    for (const k in d.perks) d.perks[k] = Math.min(Math.floor(num(j.perks && j.perks[k], 0)), PERKS[k].max);
    for (const [id, , , , max] of DECOR) { const l = Math.floor(num(+(j.decor && j.decor[id]), 0)); if (l >= 1) d.decor[id] = Math.min(l, max, 400); }
    /* gravação antiga: as flores multiplicavam a gorjeta a cada nível; agora somam. O nível é convertido pelo dinheiro já gasto nelas. */
    if (!(j.v >= 2) && d.decor.flores) d.decor.flores = clamp(Math.floor(Math.log(2 * (Math.pow(5, d.decor.flores) - 1) / 4 + 1) / Math.log(3) + 1e-9), 1, 400);
    d.radio = Math.min(Math.floor(num(j.radio, 0)), RADIO_MAX); d.best = num(j.best, 0); d.bestS = num(j.bestS, 0); d.base = num(j.base, 0); d.baseS = num(j.baseS, 0); d.seen = num(j.seen, 0);
    if (j.dc && typeof j.dc === 'object') for (const id in CAP) { const c = Math.floor(num(j.dc[id], 0)); if (c > 0) d.dc[id] = Math.min(c, 60); }
    if (Array.isArray(j.metas)) d.metas = [0, 1, 2].map(i => j.metas[i] ? 1 : 0);
    if (j.total) { d.total.served = Math.floor(num(j.total.served, 0)); d.total.lost = Math.floor(num(j.total.lost, 0)); }
    /* renome total (pontuação do ranking): gravações antigas não tinham, então é reconstruído das metas já batidas */
    let antes = d.stars; for (let i = 0; i < Math.min(d.n, 100000); i++) antes += 150 + 50 * i;
    d.total.stars = Math.max(Math.floor(num(j.total && j.total.stars, 0)), antes);
    S = d;
    S.cm = j.v >= 2 && num(j.cm, 0) >= 1 ? Math.min(j.cm, 1e280) : S.n ? cmNow() : 1;
  } catch (e) {}
}
function save() { try { S.seen = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }

/* ===================== Economia ===================== */
const SUF = ['', ' mil', ' mi', ' bi', ' tri', ' qua', ' qui', ' sex', ' sep', ' oct', ' non', ' dec'];
const fin = v => v < 1e300 ? v : v > 0 ? 1e300 : 0;
function fmt(v) {
  v = Math.floor(fin(v)); if (!(v > 0)) return '0';
  if (v < 1000) return '' + v;
  let i = Math.floor(Math.log10(v) / 3), m = v / Math.pow(1000, i);
  if (m >= 999.5) { i++; m /= 1000; } else if (m < 1) { i--; m *= 1000; }
  if (i >= SUF.length) return v.toExponential(2).replace('.', ',').replace('e+', 'e');
  return (m >= 100 ? m.toFixed(0) : m >= 10 ? m.toFixed(1) : m.toFixed(2)).replace('.', ',') + SUF[i];
}
const money$ = v => 'R$ ' + fmt(v);
function nice(v) { v = fin(v); if (v < 100) return Math.round(v); const e = Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.round(v / e) * e; }
const scale = () => Math.pow(2, Math.min(S.n, 900));
/* o custo do salão é travado na chegada à cidade (S.cm): acompanha a cidade e parte do que a casa já cobra */
const upCost = id => nice(UPS[id].base[S.up[id]] * S.cm);
const lv = id => S.decor[id] || 0;
/* os itens sem teto têm um limite de níveis por cidade: cada estação nova libera mais */
const CAP = { toalhas: n => 1 + Math.floor(n / 2), lustres: n => Math.floor((n + 1) / 4), flores: n => 1 + n, aquario: n => 1 + n };
/* e o preço deles acompanha o melhor dia da cidade anterior (em dias de faturamento), com o preço de tabela como piso;
   cada nível comprado na mesma cidade dobra o seguinte (S.dc conta as compras da cidade) */
const CAP_K = { toalhas: 3, lustres: 12, flores: 2, aquario: 2 };
const decorCap = id => Math.min(DECOR.find(x => x[0] === id)[4], CAP[id] ? CAP[id](S.n) : Infinity);
const decorCost = id => { const d = DECOR.find(x => x[0] === id); return nice(Math.min(1e290, Math.max(d[2] * Math.pow(d[3], lv(id)), (CAP_K[id] || 0) * refB() * Math.pow(2, Math.min(S.dc[id] || 0, 60))))); };
const goal = () => S.n <= 10 ? 150 + 60 * S.n + 22 * S.n * S.n : 2950 + 420 * (S.n - 10);
const selosGain = () => 3 + Math.floor(S.n / 2) + clamp(Math.floor((S.stars - goal()) / (goal() * .5)), 0, 6);
let ST = station(0);
const mod = k => ST.mod[k] || 1;
const payM = () => (1 + .2 * S.perks.fama) * Math.min(1e200, Math.pow(1.2, lv('toalhas')) * Math.pow(2, lv('lustres')));
const cmNow = () => Math.min(1e280, scale() * Math.pow(payM(), CM_E));
const price = () => Math.min(1e290, 17 * scale() * Math.pow(1.5, S.up.menu) * payM() * mod('pay'));
const tipM = () => 1 + .4 * lv('flores');
const patMul = () => (1 + .2 * S.up.lounge) * (1 + .06 * S.perks.calma) * (1 + .1 * lv('plantas')) * mod('pat');
const nTables = () => 2 + S.up.tables;
const roomH = () => nTables() > 4 ? 12.4 : 9.8;
const trayCap = () => 1 + S.up.tray;
const playerSpeed = () => 4.2 * (1 + .12 * S.up.shoes) * (1 + .04 * S.perks.pe) * (1 + .06 * lv('tapete'));
const crewMul = () => 1 + .15 * lv('cortinas');
const handMul = () => Math.pow(.85, lv('piso'));
const dayLen = () => 55 + 8 * lv('relogio');
const plateTotal = () => nTables() + 1;
/* passagem, anúncio e meta de faturamento acompanham o melhor dia da cidade anterior (S.base, S.baseS), travados na chegada */
const CM_E = .6, TK_K = 4, RADIO_MAX = 6;
const ticket = () => nice(Math.min(1e290, Math.max(500 * Math.pow(2, Math.min(S.n + 1, 900)), TK_K * refB())));
const radioCost = () => nice(Math.min(1e290, Math.max(300 * scale(), refB()) * Math.pow(2, S.radio)));
const radioStars = () => Math.ceil(goal() * .1);
const META_N = [14, 20, 26, 32, 38, 44, 50, 56, 62];
function metaDefs() {
  const a = META_N[Math.min(S.n, META_N.length - 1)], c = Math.min(40, 10 + 5 * S.n), f = nice(Math.min(1e290, Math.max(600 * scale(), 2 * refS())));
  return [{ txt: 'Atenda ' + a + ' clientes em um dia', ok: () => D.served >= a }, { txt: 'Chegue a ×' + c + ' atendimentos bons seguidos', ok: () => S.combo >= c }, { txt: 'Fature ' + money$(f) + ' em um dia', ok: () => D.money >= f }];
}
function checkMetas() {
  const m = metaDefs();
  for (let i = 0; i < 3; i++) if (!S.metas[i] && m[i].ok()) { S.metas[i] = 1; S.selos++; hudDirty = true; if (!silent) { toast('Meta da estação cumprida: +1 selo'); sfx.buy(); } }
}
/* rede de filiais: funcionários sem limite, que rendem no fim de cada dia */
const REDE_C0 = 30, REDE_K = 80, REDE_MAX = 9e15;
/* cada funcionário das filiais rende conforme o melhor dia de salão da cidade anterior (travado na chegada) */
const REDE_Y = .04;
/* gravação antiga não tem o melhor dia da cidade anterior: estima por um dia mediano com o preço de lá */
const refS = () => S.baseS || (S.n ? 3400 * scale() * payM() : 0), refB = () => S.base || refS();
const redeEach = () => fin(Math.max(4, Math.sqrt(REDE_Y * refS())));
const redeProfit = () => S.n < 1 ? 0 : S.rede * redeEach();
const redeCost = m => REDE_C0 * (m + m * (2 * S.rede + m - 1) / REDE_K);
function redeMax() { const a = REDE_C0 / REDE_K, b = REDE_C0 * (1 + (2 * S.rede - 1) / REDE_K); let m = Math.min(Math.floor((-b + Math.sqrt(b * b + 4 * a * S.money)) / (2 * a)), REDE_MAX - S.rede); if (!(m > 0)) return 0; for (let i = 0; i < 60 && m > 0 && redeCost(m) > S.money; i++) m = i < 5 ? m - 1 : Math.floor(m * .98); return m > 0 && redeCost(m) <= S.money ? m : 0; }
const crewCount = () => S.rede + S.up.cook + S.up.busser + S.up.host + S.up.waiter + S.up.dish;
const titulo = () => { const n = crewCount(); let t = TITULOS[0][1]; for (const [k, nome] of TITULOS) if (n >= k) t = nome; return t; };
const spawnEvery = () => 6.5 / (.5 + .25 * nTables()) / (1 + .3 * S.up.sign) / (1 + .12 * lv('luzes')) / mod('flow');
const COOK_T = [0, 1.5, .9, .5];

/* ===================== Mundo (não gravado) ===================== */
const W = 10, KY = 2.6;
const TPOS = [[2.5, 5], [7.5, 5], [2.5, 7.4], [7.5, 7.4], [2.5, 9.8], [7.5, 9.8], [5, 6.2], [5, 8.6]];
const PASS = { x: 2, y: 3.15 }, STOVE = { x: 5, y: 3.15 }, COUNTER = { x: 8, y: 3.15 }, SINK = { x: 3.5, y: 3.15 };
let tables = [], custs = [], queue = [], staff = [], floats = [];
let K = { pending: 0, ready: 0, prog: 0, busy: false, clean: 0, dirty: 0, wash: 0 };
const canCook = () => K.pending > 0 && K.ready < 6 && (!S.hard || K.clean > 0);
let P = { x: 5, y: 4, vx: 0, vy: 0, ph: 0, tickets: 0, carry: 0, lead: null, act: null, prog: 0, face: 1 };
let spawnT = 0, hostT = 0, viewH = 9.8, time = 0, cid = 0;
let phase = 'open', dayT = 0, closeT = 0, D = newDay(), movedOnce = false;
function newDay() { return { served: 0, lost: 0, money: 0, tips: 0, stars: 0, bonus: 0, rede: 0 }; }
const dayFrac = () => phase === 'open' ? dayT / dayLen() : 1;
const PENG = ['#2B3350', '#30343F', '#3A4568', '#463C58', '#2C4650', '#3B3F4E'];
const SHIRT = ['#5DA9E9', '#F2A65A', '#7BD88F', '#C792EA', '#F27E9B', '#F2D45A', '#62D2C3', '#9AA7FF'];

function qpos(i) { return { x: 3.4 + .85 * i, y: roomH() - .8 }; }
const DOOR = () => ({ x: 8.9, y: roomH() + .9 });
function resetWorld() {
  ST = station(S.n);
  tables = []; custs = []; queue = []; floats = [];
  K = { pending: 0, ready: 0, prog: 0, busy: false, clean: plateTotal(), dirty: 0, wash: 0 };
  P = { x: 5, y: 4.1, vx: 0, vy: 0, ph: 0, tickets: 0, carry: 0, lead: null, act: null, prog: 0, face: 1 };
  spawnT = .6; hostT = 0; viewH = roomH();
  phase = 'open'; dayT = 0; closeT = 0; D = newDay();
  syncTables(); syncStaff(true);
}
function syncTables() {
  for (let i = tables.length; i < nTables(); i++) tables.push({ i, x: TPOS[i][0], y: TPOS[i][1], state: 'free', cust: null, money: 0, stars: 0, timer: 0, oClaim: null, dClaim: null, bClaim: null, pop: 1 });
}
function syncStaff(reset) {
  if (reset) staff = [];
  staff = staff.filter(s => s.role !== 'dish' || (S.hard && S.up.dish));
  const want = [];
  if (S.up.cook) want.push('cook');
  if (S.up.host) want.push('host');
  if (S.up.busser) want.push('busser');
  if (S.up.dish && S.hard) want.push('dish');
  for (let i = 0; i < S.up.waiter; i++) want.push('waiter' + i);
  for (const id of want) {
    if (staff.find(s => s.id === id)) continue;
    const role = id.replace(/\d/, ''), d = DOOR();
    const s = { id, role, x: reset ? 5 : d.x, y: reset ? 4 : d.y - .6, st: 'idle', t: 0, ph: 0, carry: 0, tickets: 0, list: [], tgt: null, moving: false };
    if (role === 'cook') { s.x = 5; s.y = 1.75; }
    if (role === 'dish') { s.x = SINK.x; s.y = 1.75; }
    if (role === 'waiter') { s.hx = 1 + .9 * +id.slice(-1); s.hy = 3.8; }
    if (role === 'busser') { s.hx = 9.2; s.hy = 4; }
    if (reset && role !== 'cook' && role !== 'dish') { s.x = s.hx || 1.5; s.y = s.hy || roomH() - .9; }
    staff.push(s);
  }
}

/* ===================== Som e vibração ===================== */
let AC = null;
function audio() { if (AC || S.mute) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
function beep(f, d, type, vol, slide) {
  if (S.mute || !AC || silent) return;
  try {
    const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    g.gain.setValueAtTime(vol || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .02);
  } catch (e) {}
}
let silent = false;
const sfxT = {}, gap = (k, ms) => { const n = Date.now(); if (n - (sfxT[k] || 0) < ms) return false; sfxT[k] = n; return true; };
const sfx = {
  tick() { if (gap('t', 70)) beep(660, .07, 'triangle', .04); },
  coin() { if (!gap('c', 140)) return; beep(880, .08, 'triangle', .05); setTimeout(() => beep(1320, .12, 'triangle', .05), 70); },
  bad() { if (gap('b', 250)) beep(200, .22, 'sawtooth', .03, 120); },
  combo(n) { const f = 660 * Math.pow(1.06, Math.min(n, 30)); beep(f, .09, 'triangle', .05); setTimeout(() => beep(f * 1.5, .16, 'triangle', .05), 90); },
  vip() { [1047, 1319, 1568].forEach((f, i) => setTimeout(() => beep(f, .14, 'sine', .05), i * 90)); },
  buy() { beep(520, .09, 'triangle', .05); setTimeout(() => beep(780, .09, 'triangle', .05), 80); setTimeout(() => beep(1040, .16, 'triangle', .05), 160); },
  whistle() { beep(740, .5, 'square', .03); setTimeout(() => beep(590, .7, 'square', .03), 380); },
};
function buzz(ms) { if (S.mute || silent) return; try { const ua = navigator.userActivation; if (navigator.vibrate && (!ua || ua.hasBeenActive)) navigator.vibrate(ms); } catch (e) {} }

/* ===================== Regras do salão ===================== */
function float(x, y, txt, col) { if (!silent) floats.push({ x, y, txt, col: col || '#F2EEE6', t: 0 }); }
function addMoney(v) { S.money = fin(S.money + fin(v)); hudDirty = true; }
function freeTable() { return tables.find(t => t.state === 'free'); }
function moveTo(e, x, y, sp, dt) {
  const dx = x - e.x, dy = y - e.y, d = Math.hypot(dx, dy);
  if (d < .06) { e.moving = false; return true; }
  const st = Math.min(d, sp * dt);
  e.x += dx / d * st; e.y += dy / d * st; e.ph += dt * 11; e.moving = true;
  if (Math.abs(dx) > .02) e.face = dx > 0 ? 1 : -1;
  return d - st < .06;
}
function spawn() {
  const d = DOOR();
  const c = { id: ++cid, x: d.x, y: d.y, ph: Math.random() * 6, body: PENG[Math.floor(Math.random() * PENG.length)], shirt: SHIRT[Math.floor(Math.random() * SHIRT.length)], acc: Math.floor(Math.random() * 4), size: .86 + Math.random() * .16, state: 'queue', p: 1, table: null, arrived: false, happy: 0, vip: S.total.served >= 8 && !custs.some(x => x.vip) && Math.random() < .07 };
  custs.push(c); queue.push(c);
  if (c.vip && !silent) { toast('Cliente ilustre na fila: paga 4 vezes mais e rende 2 estrelas a mais'); sfx.vip(); }
}
function seat(c, t) {
  const i = queue.indexOf(c); if (i >= 0) queue.splice(i, 1);
  if (P.lead === c) P.lead = null;
  c.state = 'toTable'; c.table = t; c.p = Math.min(1, c.p + .25);
  t.state = 'seating'; t.cust = c;
}
function takeOrder(t) { t.state = 'food'; t.cust.p = Math.min(1, t.cust.p + .25); t.oClaim = null; }
function serve(t) {
  const c = t.cust, f = c.p, pay = price() * (c.vip ? 4 : 1);
  if (f > .4) S.combo++; else S.combo = 0;
  if (f > .4 && (S.combo === 5 || (S.combo % 10 === 0 && S.combo <= 50)) && !silent) { float(t.x, t.y - 1.7, '×' + S.combo + ' seguidos!', '#FFC46B'); sfx.combo(S.combo); }
  const tip = pay * .6 * f * (1 + Math.min(S.combo, 20) * .05) * tipM() * (S.hard ? 1.25 : 1) * mod('tip');
  t.money = fin(pay + tip); t.stars = f > .5 ? 3 : f > .22 ? 2 : 1; if (t.stars === 3) t.stars += lv('quadros'); if (c.vip) t.stars += 2;
  D.tips = fin(D.tips + tip); checkMetas();
  t.state = 'eating'; t.timer = 3.5 * mod('eat') * Math.pow(.85, lv('vitrola')); t.dClaim = null; c.happy = t.stars; hudDirty = true;
}
function clean(t) {
  addMoney(t.money); S.stars += t.stars; S.served++; S.total.served++;
  D.money = fin(D.money + t.money); D.served++; D.stars += t.stars; S.total.stars += t.stars; checkMetas();
  float(t.x, t.y - .7, '+' + money$(t.money), '#FFC46B');
  float(t.x, t.y - 1.15, '★'.repeat(t.stars), t.stars > 3 ? '#FFC46B' : '#F2EEE6');
  if (S.hard) K.dirty++;
  t.money = 0; t.stars = 0; t.state = 'free'; t.bClaim = null; t.pop = 1.25; hudDirty = true;
}
function leaveAngry(c) {
  S.combo = 0; S.total.lost++; D.lost++; hudDirty = true;
  const t = c.table;
  if (t) { if (t.state === 'food' && K.pending > 0) K.pending--; t.state = 'free'; t.cust = null; t.oClaim = t.dClaim = null; }
  const i = queue.indexOf(c); if (i >= 0) queue.splice(i, 1);
  if (P.lead === c) P.lead = null;
  c.state = 'leave'; c.table = null; c.angry = true;
  float(c.x, c.y - 1.1, 'foi embora', '#FF8A84'); sfx.bad();
}

function stepCustomers(dt) {
  if (phase === 'open') spawnT -= dt;
  if (phase === 'open' && spawnT <= 0) { if (queue.length < 5) { spawn(); spawnT = spawnEvery() * (.75 + Math.random() * .5); } else spawnT = 1; }
  const pm = patMul();
  for (const c of custs) {
    if (c.state === 'queue') {
      if (P.lead === c) {
        const d = Math.hypot(P.x - c.x, P.y - c.y);
        if (d > .75) moveTo(c, P.x, P.y, 4.6, dt); else c.moving = false;
        c.p -= dt / (60 * pm);
      } else {
        const q = qpos(queue.indexOf(c));
        c.arrived = moveTo(c, q.x, q.y, 2.6, dt) || c.arrived;
        if (c.arrived) c.p -= dt / (50 * pm);
      }
      if (c.p <= 0) leaveAngry(c);
    } else if (c.state === 'toTable') {
      const t = c.table;
      if (moveTo(c, t.x, t.y - .36, 3, dt)) { c.state = 'sit'; t.state = 'order'; }
    } else if (c.state === 'sit') {
      const t = c.table;
      if (t.state === 'order') c.p -= dt / (36 * pm);
      else if (t.state === 'food') c.p -= dt / (48 * pm);
      else if (t.state === 'eating') { t.timer -= dt; if (t.timer <= 0) { t.state = 'dirty'; t.cust = null; c.table = null; c.state = 'leave'; if (c.happy >= 3) float(c.x, c.y - 1.2, '♥', '#FF8FA3'); } }
      if (c.p <= 0) leaveAngry(c);
    } else if (c.state === 'leave') {
      const d = DOOR();
      if (moveTo(c, d.x, d.y, 3, dt)) c.gone = true;
    }
  }
  if (custs.some(c => c.gone)) custs = custs.filter(c => !c.gone);
}

function nearest(list, e) { let b = null, bd = 1e9; for (const t of list) { const d = Math.hypot(t.x - e.x, t.y - e.y); if (d < bd) { bd = d; b = t; } } return b; }
function stepStaff(dt) {
  // cozinha
  K.busy = false;
  const cm = crewMul();
  if (S.up.cook && canCook()) { K.busy = true; K.prog += dt * cm / (COOK_T[S.up.cook] * mod('cook')); }
  if (S.hard && S.up.dish && K.dirty > 0) { K.wash += dt * cm / (S.up.dish > 1 ? .7 : 1.5); if (K.wash >= 1) { K.wash = 0; K.dirty--; K.clean++; } } else if (!P.act || P.act.k !== 'sink') K.wash = 0;
  // recepção
  if (S.up.host) {
    const head = queue[0];
    if (head && head.arrived && P.lead !== head && freeTable()) { hostT += dt * cm; if (hostT > (S.up.host > 1 ? .7 : 2)) { hostT = 0; seat(head, nearest(tables.filter(t => t.state === 'free'), head)); } }
    else hostT = 0;
  }
  for (const w of staff) {
    if (w.role === 'cook') { w.moving = false; w.ph += K.busy ? dt * 14 : 0; continue; }
    if (w.role === 'dish') { w.moving = false; w.busy = K.dirty > 0; w.ph += w.busy ? dt * 12 : 0; continue; }
    if (w.role === 'host') { moveTo(w, 1.6, roomH() - .95, 3, dt); continue; }
    if (w.role === 'busser') {
      const sp = (S.up.busser > 1 ? 4.6 : 3.1) * cm, dur = (S.up.busser > 1 ? .35 : .7) / cm;
      if (w.st === 'idle') {
        const t = nearest(tables.filter(t => t.state === 'dirty' && !t.bClaim), w);
        if (t) { t.bClaim = w; w.tgt = t; w.st = 'go'; w.t = 0; } else moveTo(w, w.hx, w.hy, sp * .6, dt);
      } else {
        const t = w.tgt;
        if (t.state !== 'dirty') { if (t.bClaim === w) t.bClaim = null; w.st = 'idle'; }
        else if (moveTo(w, t.x + .85, t.y + .1, sp, dt)) { w.t += dt; if (w.t > dur) { clean(t); if (!silent) sfx.coin(); w.st = 'idle'; } }
      }
      continue;
    }
    // garçom
    const sp = 3.4 * cm;
    if (w.st === 'idle') {
      const ord = tables.filter(t => t.state === 'order' && !t.oClaim);
      const need = tables.filter(t => t.state === 'food' && !t.dClaim);
      if (w.tickets > 0 && !(ord.length && w.tickets < 3)) w.st = 'toPass';
      else if (!w.tickets && K.ready > 0 && need.length) w.st = 'toCounter';
      else if (ord.length) { const t = nearest(ord, w); t.oClaim = w; w.tgt = t; w.st = 'toOrder'; w.t = 0; }
      else moveTo(w, w.hx, w.hy, sp * .6, dt);
    } else if (w.st === 'toPass') {
      if (moveTo(w, PASS.x + .5, PASS.y + .15, sp, dt)) { K.pending += w.tickets; w.tickets = 0; w.st = 'idle'; }
    } else if (w.st === 'toCounter') {
      if (moveTo(w, COUNTER.x - .5, COUNTER.y + .15, sp, dt)) {
        const need = tables.filter(t => t.state === 'food' && !t.dClaim), k = Math.min(2, K.ready, need.length);
        if (!k) w.st = 'idle';
        else { K.ready -= k; w.carry = k; w.list = need.slice(0, k); w.list.forEach(t => t.dClaim = w); w.st = 'deliver'; w.t = 0; }
      }
    } else if (w.st === 'deliver') {
      const t = w.list[0];
      if (!t) { K.ready += w.carry; w.carry = 0; w.st = 'idle'; }
      else if (t.state !== 'food') { if (t.dClaim === w) t.dClaim = null; w.list.shift(); }
      else if (moveTo(w, t.x - .85, t.y + .1, sp, dt)) { w.t += dt; if (w.t > .3) { w.t = 0; serve(t); w.carry--; w.list.shift(); } }
    } else if (w.st === 'toOrder') {
      const t = w.tgt;
      if (t.state !== 'order') { if (t.oClaim === w) t.oClaim = null; w.st = 'idle'; }
      else if (moveTo(w, t.x - .85, t.y + .1, sp, dt)) { w.t += dt; if (w.t > .7) { takeOrder(t); w.tickets++; w.st = 'idle'; } }
    }
  }
  while (K.prog >= 1) { K.prog -= 1; if (canCook()) { K.pending--; K.ready++; if (S.hard) K.clean--; } else K.prog = 0; }
  if (!canCook()) K.prog = Math.min(K.prog, .99);
}

/* ação do jogador: a tarefa mais próxima ao alcance avança sozinha */
function playerAction() {
  let best = null, bd = 1e9;
  const hm = handMul();
  const tryA = (x, y, r, a) => { if (a.dur) a.dur *= hm; const d = Math.hypot(P.x - x, P.y - y); if (d < r && d < bd) { bd = d; best = a; best.x = x; best.y = y; } };
  const head = queue[0];
  if (head && head.arrived && !P.lead && freeTable()) tryA(head.x, head.y, 1.25, { k: 'greet' + head.id, dur: .3, ry: -.4, run() { P.lead = head; } });
  for (const t of tables) {
    if (t.state === 'free' && P.lead) tryA(t.x, t.y, 1.3, { k: 'seat' + t.i, dur: .25, run() { seat(P.lead, t); } });
    else if (t.state === 'order') tryA(t.x, t.y, 1.3, { k: 'ord' + t.i, dur: .5, run() { takeOrder(t); P.tickets++; } });
    else if (t.state === 'food' && P.carry > 0) tryA(t.x, t.y, 1.3, { k: 'srv' + t.i, dur: .3, run() { P.carry--; serve(t); } });
    else if (t.state === 'dirty') tryA(t.x, t.y, 1.3, { k: 'cln' + t.i, dur: .45, run() { clean(t); sfx.coin(); } });
  }
  if (P.tickets > 0) tryA(PASS.x, PASS.y, 1.15, { k: 'pass', dur: .35, ry: -.6, run() { K.pending += P.tickets; P.tickets = 0; } });
  if (canCook()) tryA(STOVE.x, STOVE.y, 1.15, { k: 'stove', cook: true, ry: -.6 });
  if (S.hard && K.dirty > 0) tryA(SINK.x, SINK.y, 1.0, { k: 'sink', dur: 1, ry: -.6, run() { K.dirty--; K.clean++; } });
  if (K.ready > 0 && P.carry < trayCap() && tables.filter(t => t.state === 'food' && !t.dClaim).length > P.carry) tryA(COUNTER.x, COUNTER.y, 1.15, { k: 'cnt', dur: .25, ry: -.6, run() { K.ready--; P.carry++; } });
  return best;
}
function stepPlayer(dt) {
  let ix = joy.x, iy = joy.y;
  if (keys.left) ix -= 1; if (keys.right) ix += 1; if (keys.up) iy -= 1; if (keys.down) iy += 1;
  const m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; }
  const sp = playerSpeed();
  P.x += ix * sp * dt; P.y += iy * sp * dt;
  P.moving = m > .08; if (P.moving) { movedOnce = true; P.ph += dt * 12 * Math.min(1, m); if (Math.abs(ix) > .1) P.face = ix > 0 ? 1 : -1; }
  for (const t of tables) { const dx = P.x - t.x, dy = P.y - (t.y - .1), d = Math.hypot(dx, dy * 1.25); if (d < .82 && d > 0) { const k = .82 / d; P.x = t.x + dx * k; P.y = (t.y - .1) + dy * k; } }
  P.x = clamp(P.x, .5, W - .5); P.y = clamp(P.y, KY + .5, roomH() - .35);
  const a = playerAction();
  if (!a) { P.act = null; P.prog = 0; return; }
  if (!P.act || P.act.k !== a.k) P.prog = 0;
  P.act = a;
  if (a.cook) { K.prog += dt / (1.4 * handMul() * mod('cook')); K.busy = true; P.prog = K.prog; return; }
  P.prog += dt / a.dur;
  if (P.prog >= 1) { P.prog = 0; P.act = null; a.run(); sfx.tick(); buzz(8); }
}
function startDay() {
  phase = 'open'; dayT = 0; closeT = 0; D = newDay(); spawnT = .6; floats = [];
  K.pending = 0; K.prog = 0; K.dirty = 0; K.wash = 0; K.clean = Math.max(0, plateTotal() - K.ready); P.tickets = 0; P.carry = 0; P.lead = null; P.act = null; P.prog = 0;
  for (const w of staff) { w.st = 'idle'; w.carry = 0; w.tickets = 0; w.list = []; w.t = 0; }
  hudDirty = true;
}
function endDay() {
  for (const t of tables) { if (t.state === 'dirty') clean(t); t.state = 'free'; t.cust = null; t.oClaim = t.dClaim = t.bClaim = null; }
  D.bonus = D.served > 0 && D.lost === 0 ? nice(D.money * (.2 + .1 * lv('aquario'))) : 0;
  if (D.bonus) addMoney(D.bonus);
  D.rede = Math.floor(fin(redeProfit())); if (D.rede) addMoney(D.rede);
  const tot = fin(D.money + D.bonus + D.rede); D.rec = S.best > 0 && tot > S.best; if (tot > S.best) S.best = tot; if (D.money > S.bestS) S.bestS = D.money;
  phase = 'closed'; S.day++; save(); rankSend(); showDayEnd();
}
function stepDay(dt) {
  if (phase === 'open') {
    dayT += dt;
    if (dayT >= dayLen()) { phase = 'closing'; closeT = 0; hudDirty = true; if (!silent) { toast('Portas fechadas. Atenda quem ainda está na casa.'); sfx.whistle(); } }
  } else if (phase === 'closing') {
    closeT += dt;
    if (closeT > 80) for (const c of custs) if (c.state !== 'leave') { const t = c.table; if (t) { t.state = 'free'; t.cust = null; } c.table = null; c.state = 'leave'; queue.length = 0; if (P.lead === c) P.lead = null; }
    if (!custs.length) endDay();
  }
}
function step(dt) {
  if (phase === 'closed') return;
  time += dt;
  stepDay(dt); if (phase === 'closed') return;
  stepCustomers(dt); stepPlayer(dt); stepStaff(dt);
  viewH += (roomH() - viewH) * Math.min(1, dt * 4);
  for (const t of tables) t.pop += (1 - t.pop) * Math.min(1, dt * 10);
  for (const f of floats) f.t += dt;
  if (floats.length && floats[0].t > 1.3) floats.shift();
}

/* ===================== Dica do primeiro ciclo ===================== */
function hintNow() {
  if (!movedOnce && S.total.served < 1) return { txt: 'Arraste o dedo em qualquer lugar da tela para andar (no computador, setas ou WASD)' };
  if (S.total.served < 3) {
    if (P.lead) { const t = freeTable(); return t ? { txt: 'Leve o cliente até uma mesa livre', x: t.x, y: t.y } : null; }
    if (P.carry > 0) { const t = tables.find(t => t.state === 'food'); if (t) return { txt: 'Entregue o prato na mesa', x: t.x, y: t.y }; }
    if (K.ready > 0 && tables.some(t => t.state === 'food')) return { txt: 'Pegue o prato pronto no balcão', x: COUNTER.x, y: COUNTER.y - .6 };
    if (P.tickets > 0) return { txt: 'Leve o pedido até a janela da cozinha', x: PASS.x, y: PASS.y - .6 };
    const o = tables.find(t => t.state === 'order'); if (o) return { txt: 'Fique ao lado da mesa para anotar o pedido', x: o.x, y: o.y };
    if (S.hard && K.pending > 0 && !K.clean && K.dirty > 0) return { txt: 'Sem prato limpo: lave a louça na pia', x: SINK.x, y: SINK.y - .6 };
    if (K.pending > 0 && !S.up.cook) return { txt: 'Fique em frente à chapa para preparar o prato', x: STOVE.x, y: STOVE.y - .6 };
    const d = tables.find(t => t.state === 'dirty'); if (d) return { txt: 'Fique ao lado da mesa para limpar e receber', x: d.x, y: d.y };
    const h = queue[0]; if (h && h.arrived && freeTable()) return { txt: 'Fique ao lado de quem chegou para receber', x: h.x, y: h.y - .5 };
    return null;
  }
  if (S.hard && K.pending > 0 && !K.clean && K.dirty > 0 && !S.up.dish) return { txt: 'Sem prato limpo: lave a louça na pia', x: SINK.x, y: SINK.y - .6 };
  if (!S.up.cook && S.money >= upCost('cook')) return { txt: 'Dá para contratar o cozinheiro: abra a Loja' };
  return null;
}

/* ===================== Desenho ===================== */
const cv = $('cv'), ctx = cv.getContext('2d'), frame = $('frame');
let cw = 0, ch = 0, dpr = 1, sc = 30, ox = 0, oy = 0;
function resize() {
  cw = frame.clientWidth; ch = frame.clientHeight; dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
}
function layout() {
  const top = 78, bot = 84, ah = ch - top - bot;
  sc = Math.min(cw / (W + .3), ah / (viewH + 1.5));
  ox = (cw - W * sc) / 2; oy = top + Math.max(0, (ah - (viewH + 1.5) * sc) / 2) + .1 * sc;
}
function rr(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else { ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); } }
function circ(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); }
function ell(x, y, a, b) { ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, 6.2832); }
const hsl = (h, s, l, a) => 'hsla(' + h + ',' + s + '%,' + l + '%,' + (a == null ? 1 : a) + ')';

function plate(x, y, r, food) {
  ctx.fillStyle = '#F2EEE6'; ell(x, y, r, r * .62); ctx.fill();
  ctx.fillStyle = 'rgba(20,20,20,.08)'; ell(x, y, r * .68, r * .4); ctx.fill();
  if (food) { ctx.fillStyle = food; ell(x, y - r * .1, r * .48, r * .3); ctx.fill(); }
}
function person(x, y, o) {
  const k = o.size || 1, w = o.moving ? Math.sin(o.ph) : 0, b = o.moving ? Math.abs(w) * .04 : 0, f = o.face || 1, ex = f * .02;
  if (o.me) { ctx.strokeStyle = 'rgba(219,56,51,.75)'; ctx.lineWidth = .045; ell(x, y + .02, .36, .14); ctx.stroke(); }
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ell(x, y + .03, .27 * k, .09 * k); ctx.fill();
  ctx.save(); ctx.translate(x, y - b); ctx.scale(k, k); ctx.rotate(w * .08);
  if (!o.sit) { ctx.fillStyle = '#F5A623'; ell(-.11, -.02 + w * .03, .1, .055); ctx.fill(); ell(.11, -.02 - w * .03, .1, .055); ctx.fill(); }
  ctx.fillStyle = o.body;
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * .24, -.5); ctx.rotate(-sd * (.3 + (o.carry && sd === f ? .9 : 0) + w * sd * .22)); ell(0, .13, .07, .19); ctx.fill(); ctx.restore(); }
  ell(0, -.42, .27, .4); ctx.fill();
  ctx.fillStyle = '#F6F3EC'; ell(0, -.33, .19, .28); ctx.fill();
  ell(-.085 + ex, -.63, .1, .105); ctx.fill(); ell(.085 + ex, -.63, .1, .105); ctx.fill();
  if (o.apron) { ctx.fillStyle = o.apron; rr(-.15, -.4, .3, .33, .08); ctx.fill(); }
  ctx.fillStyle = '#141414';
  if (o.angry) { ctx.save(); ctx.lineWidth = .035; ctx.strokeStyle = '#141414'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-.14 + ex, -.7); ctx.lineTo(-.05 + ex, -.66); ctx.moveTo(.14 + ex, -.7); ctx.lineTo(.05 + ex, -.66); ctx.stroke(); ctx.restore(); }
  circ(-.085 + ex * 2, -.62, .03); ctx.fill(); circ(.085 + ex * 2, -.62, .03); ctx.fill();
  ctx.fillStyle = '#fff'; circ(-.075 + ex * 2, -.63, .01); ctx.fill(); circ(.095 + ex * 2, -.63, .01); ctx.fill();
  ctx.fillStyle = '#F5A623'; ctx.beginPath(); ctx.moveTo(-.065 + ex, -.565); ctx.lineTo(.065 + ex, -.565); ctx.lineTo(ex * 3, -.48); ctx.closePath(); ctx.fill();
  if (o.scarf) { ctx.fillStyle = o.scarf; rr(-.21, -.5, .42, .085, .04); ctx.fill(); rr(-f * .16 - .045, -.48, .09, .2, .035); ctx.fill(); }
  if (o.bow) { ctx.fillStyle = o.bow; ctx.beginPath(); ctx.moveTo(0, -.46); ctx.lineTo(-.1, -.52); ctx.lineTo(-.1, -.4); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -.46); ctx.lineTo(.1, -.52); ctx.lineTo(.1, -.4); ctx.closePath(); ctx.fill(); circ(0, -.46, .03); ctx.fill(); }
  if (o.hat === 'cap') { ctx.fillStyle = '#DB3833'; ctx.beginPath(); ctx.arc(0, -.74, .21, Math.PI, 0); ctx.closePath(); ctx.fill(); rr(-.25 + f * .06, -.77, .5, .065, .03); ctx.fill(); ctx.fillStyle = '#FFC46B'; circ(0, -.84, .04); ctx.fill(); }
  if (o.hat === 'chef') { ctx.fillStyle = '#F6F3EC'; rr(-.17, -.98, .34, .22, .05); ctx.fill(); circ(-.12, -1.0, .1); ctx.fill(); circ(.12, -1.0, .1); ctx.fill(); circ(0, -1.05, .12); ctx.fill(); ctx.fillStyle = 'rgba(20,20,20,.12)'; ctx.fillRect(-.17, -.8, .34, .03); }
  if (o.hat === 'crown') { ctx.fillStyle = '#FFC46B'; ctx.beginPath(); ctx.moveTo(-.17, -.76); ctx.lineTo(-.19, -.96); ctx.lineTo(-.09, -.87); ctx.lineTo(0, -1.0); ctx.lineTo(.09, -.87); ctx.lineTo(.19, -.96); ctx.lineTo(.17, -.76); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#DB3833'; circ(0, -.83, .03); ctx.fill(); }
  if (o.hat === 'band') { ctx.fillStyle = o.band; rr(-.22, -.79, .44, .07, .03); ctx.fill(); }
  if (o.hat === 'beanie') { ctx.fillStyle = o.band; ctx.beginPath(); ctx.arc(0, -.72, .22, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#F6F3EC'; rr(-.23, -.76, .46, .07, .03); ctx.fill(); circ(0, -.95, .06); ctx.fill(); }
  if (o.hat === 'flower') { ctx.fillStyle = o.band; for (let i = 0; i < 5; i++) { circ(.15 + Math.cos(i * 1.257) * .05, -.78 + Math.sin(i * 1.257) * .05, .04); ctx.fill(); } ctx.fillStyle = '#FFC46B'; circ(.15, -.78, .03); ctx.fill(); }
  ctx.restore();
  const yy = y - b;
  if (o.carry) for (let i = 0; i < o.carry; i++) plate(x + f * .36, yy - .5 - i * .12, .2, '#E8743B');
  if (o.tickets) { ctx.fillStyle = '#FFF6D8'; for (let i = 0; i < Math.min(o.tickets, 3); i++) { rr(x - f * .36 - .07, yy - .5 - i * .05, .14, .18, .02); ctx.fill(); } }
}
function ring(x, y, r, p, col) {
  ctx.lineWidth = .1; ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(20,20,20,.5)'; circ(x, y, r); ctx.stroke();
  ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + 6.2832 * clamp(p, 0, 1)); ctx.stroke();
}
const patCol = p => p > .55 ? '#7BD88F' : p > .28 ? '#FFC46B' : '#FF6B63';
function bubble(x, y, kind, p) {
  const bob = Math.sin(time * 4 + x) * .03; y += bob;
  ctx.fillStyle = '#F2EEE6'; circ(x, y, .27); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - .09, y + .23); ctx.lineTo(x, y + .4); ctx.lineTo(x + .09, y + .23); ctx.fill();
  ctx.lineWidth = .07; ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(20,20,20,.15)'; circ(x, y, .27); ctx.stroke();
  ctx.strokeStyle = patCol(p); ctx.beginPath(); ctx.arc(x, y, .27, -Math.PI / 2, -Math.PI / 2 + 6.2832 * clamp(p, 0, 1)); ctx.stroke();
  if (kind === 'order') { ctx.fillStyle = '#141414'; rr(x - .11, y - .12, .22, .05, .02); ctx.fill(); rr(x - .11, y - .025, .22, .05, .02); ctx.fill(); rr(x - .11, y + .07, .13, .05, .02); ctx.fill(); }
  else { ctx.fillStyle = '#141414'; ell(x, y + .03, .15, .09); ctx.fill(); ctx.fillStyle = '#E8743B'; ell(x, y, .09, .06); ctx.fill(); }
}

const MIX = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',') + ')';
function skyCol() {
  const f = dayFrac(), A = [143, 211, 255], B = [93, 183, 245], C = [245, 158, 91], N = [27, 33, 64];
  if (phase !== 'open') return MIX(C, N, clamp(closeT / 6, 0, 1));
  return f < .5 ? MIX(A, B, f * 2) : f < .8 ? B.length && MIX(B, B, 0) : MIX(B, C, (f - .8) / .2);
}
function drawRoom(H) {
  const hue = ST.hue, D = S.decor;
  // plataforma e trilhos
  ctx.fillStyle = '#1B1E28'; rr(-.2, H + .25, W + .4, 1.05, .2); ctx.fill();
  ctx.fillStyle = '#F2EEE6'; ctx.font = '700 .2px Outfit, system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const pw = ctx.measureText(ST.nome.toUpperCase()).width + .36; rr(.3, H + .32, pw, .26, .06); ctx.fill();
  ctx.fillStyle = '#141414'; ctx.fillText(ST.nome.toUpperCase(), .48, H + .46);
  ctx.fillStyle = 'rgba(242,238,230,.16)';
  for (let x = .1; x < W; x += .7) ctx.fillRect(x, H + .62, .16, .5);
  ctx.fillStyle = 'rgba(242,238,230,.34)'; ctx.fillRect(-.2, H + .7, W + .4, .06); ctx.fillRect(-.2, H + .98, W + .4, .06);
  // piso
  ctx.save(); rr(0, 0, W, H, .35); ctx.clip();
  ctx.fillStyle = '#5B4638'; ctx.fillRect(0, 0, W, H);
  if (D.piso) {
    for (let y = 0; y < H / .8; y++) for (let x = 0; x < W / .8; x++) {
      ctx.fillStyle = (x + y) % 2 ? hsl(hue, 30, 62) : '#EDE3D2'; ctx.fillRect(x * .8, KY + y * .8, .8, .8);
      ctx.fillStyle = 'rgba(20,20,20,.16)'; circ(x * .8 + .4, KY + y * .8 + .4, .12); ctx.fill();
    }
    ctx.fillStyle = 'rgba(20,16,12,.25)'; ctx.fillRect(0, KY, W, H);
  } else {
    for (let r = 0, y = KY; y < H; y += .62, r++) {
      ctx.fillStyle = r % 2 ? 'rgba(255,220,180,.035)' : 'rgba(0,0,0,.05)'; ctx.fillRect(0, y, W, .62);
      ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.fillRect(0, y, W, .03);
      for (let x = (r % 3) * 1.1 + .7; x < W; x += 3.3) ctx.fillRect(x, y, .03, .62);
    }
  }
  if (D.tapete) {
    const ty = KY + .9, th = H - KY - 2.4;
    ctx.fillStyle = hsl(hue, 45, 38); rr(3.6, ty, 2.8, th, .25); ctx.fill();
    ctx.strokeStyle = 'rgba(242,238,230,.5)'; ctx.lineWidth = .05; rr(3.8, ty + .2, 2.4, th - .4, .15); ctx.stroke();
  }
  // cozinha
  ctx.fillStyle = '#2B2F3C'; ctx.fillRect(0, 0, W, KY - .1);
  for (let x = 0; x < W; x += .5) { ctx.fillStyle = 'rgba(242,238,230,.035)'; ctx.fillRect(x, .9, .47, .5); ctx.fillRect(x - .25, 1.43, .47, .5); }
  ctx.fillStyle = hsl(hue, 42, 40); ctx.fillRect(0, 0, W, .9);
  ctx.fillStyle = hsl(hue, 42, 32); ctx.fillRect(0, .78, W, .12);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(0, .9, W, .1);
  // janela: o céu acompanha a hora do dia
  ctx.fillStyle = '#F2EEE6'; rr(4.1, .1, 1.8, .64, .08); ctx.fill();
  ctx.fillStyle = skyCol(); rr(4.17, .16, 1.66, .52, .05); ctx.fill();
  if (phase === 'open') { ctx.fillStyle = 'rgba(255,255,255,.75)'; const cx = 4.3 + ((time * .03) % 1) * 1.3; ell(cx, .34, .16, .06); ctx.fill(); ell(cx + .1, .3, .1, .06); ctx.fill(); }
  else { ctx.fillStyle = 'rgba(255,255,255,.8)'; circ(5.5, .3, .07); ctx.fill(); }
  ctx.fillStyle = '#F2EEE6'; ctx.fillRect(4.97, .16, .06, .52);
  // banquinhos
  for (const t of tables) { ctx.fillStyle = 'rgba(0,0,0,.22)'; ell(t.x, t.y - .36, .24, .1); ctx.fill(); ctx.fillStyle = '#7A4E2E'; ell(t.x, t.y - .42, .22, .1); ctx.fill(); ctx.fillStyle = '#96643D'; ell(t.x, t.y - .45, .2, .085); ctx.fill(); }
  if (D.quadros) for (const [qx, c] of [[1.1, '#FFC46B'], [3.2, '#62D2C3'], [8.9, '#F27E9B']]) { ctx.fillStyle = '#F2EEE6'; rr(qx - .3, .1, .6, .44, .04); ctx.fill(); ctx.fillStyle = c; rr(qx - .23, .16, .46, .32, .02); ctx.fill(); ctx.fillStyle = 'rgba(20,20,20,.35)'; ctx.beginPath(); ctx.moveTo(qx - .23, .48); ctx.lineTo(qx - .02, .26); ctx.lineTo(qx + .23, .48); ctx.fill(); }
  if (D.relogio) { ctx.fillStyle = '#141414'; circ(7.0, .33, .27); ctx.fill(); ctx.fillStyle = '#F2EEE6'; circ(7.0, .33, .22); ctx.fill(); ctx.strokeStyle = '#141414'; ctx.lineWidth = .035; ctx.lineCap = 'round'; const a = time * .4; ctx.beginPath(); ctx.moveTo(7.0, .33); ctx.lineTo(7.0 + Math.sin(a) * .16, .33 - Math.cos(a) * .16); ctx.moveTo(7.0, .33); ctx.lineTo(7.0 + Math.sin(a / 12) * .1, .33 - Math.cos(a / 12) * .1); ctx.stroke(); }
  if (D.cortinas) for (const cx of [0, W - .34]) { ctx.fillStyle = hsl(hue, 50, 46); rr(cx, KY + .1, .34, 2.6, .12); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(cx + .1, KY + .1, .05, 2.6); ctx.fillRect(cx + .22, KY + .1, .05, 2.6); ctx.fillStyle = '#FFC46B'; ctx.fillRect(cx, KY + 1.5, .34, .09); }
  ctx.restore();
  // porta
  const d = DOOR();
  ctx.fillStyle = '#4A3B33'; ctx.fillRect(d.x - .6, H - .05, 1.2, .35);
  ctx.fillStyle = hsl(hue, 42, 40); rr(d.x - .5, H - .5, 1, .34, .08); ctx.fill();
  const open = phase === 'open';
  ctx.fillStyle = open ? '#7BD88F' : '#FF6B63'; rr(d.x - .46, H + .34, .92, .24, .06); ctx.fill();
  ctx.fillStyle = '#141414'; ctx.font = '700 .15px Outfit, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(open ? 'ABERTO' : 'FECHADO', d.x, H + .47);
  // cozinheiro fica atrás do balcão
  const cook = staff.find(s => s.role === 'cook');
  if (cook) person(cook.x, cook.y, { body: '#30343F', apron: '#F6F3EC', hat: 'chef', moving: K.busy && !!S.up.cook, ph: cook.ph, size: 1.05 });
  const dishw = staff.find(s => s.role === 'dish');
  if (dishw) person(dishw.x, dishw.y, { body: '#3A4568', apron: '#5DA9E9', hat: 'band', band: '#5DA9E9', moving: dishw.busy, ph: dishw.ph, size: 1 });
  // balcão
  ctx.fillStyle = 'rgba(0,0,0,.25)'; rr(.25, KY - .5, W - .5, .7, .14); ctx.fill();
  ctx.fillStyle = '#B98556'; rr(.25, KY - .62, W - .5, .7, .14); ctx.fill();
  ctx.fillStyle = '#D6A46E'; rr(.25, KY - .62, W - .5, .42, .14); ctx.fill();
  // janela de pedidos
  ctx.fillStyle = '#2B2F3C'; rr(PASS.x - .6, KY - 1.25, 1.2, .5, .08); ctx.fill();
  ctx.fillStyle = '#8A8FA3'; ctx.fillRect(PASS.x - .5, KY - 1.12, 1, .05);
  for (let i = 0; i < Math.min(K.pending, 5); i++) { ctx.fillStyle = '#FFF6D8'; rr(PASS.x - .46 + i * .2, KY - 1.1, .15, .26, .02); ctx.fill(); }
  // chapa
  ctx.fillStyle = '#23252E'; rr(STOVE.x - .6, KY - .58, 1.2, .36, .08); ctx.fill();
  ctx.fillStyle = '#3A3E4D'; ell(STOVE.x, KY - .42, .4, .13); ctx.fill();
  if (K.busy) {
    ctx.fillStyle = '#E8743B'; ell(STOVE.x, KY - .44, .22, .08); ctx.fill();
    for (let i = 0; i < 3; i++) { const t = (time * .9 + i * .33) % 1; ctx.fillStyle = 'rgba(242,238,230,' + (.3 * (1 - t)) + ')'; circ(STOVE.x - .18 + i * .18 + Math.sin(time * 3 + i) * .05, KY - .6 - t * .6, .08 + t * .08); ctx.fill(); }
  }
  if (canCook() && (K.busy || K.prog > 0)) ring(STOVE.x, KY - 1.25, .24, K.prog, '#FFC46B');
  // pia (modo desafio)
  if (S.hard) {
    const sx = SINK.x, dw = staff.find(s => s.role === 'dish');
    ctx.fillStyle = '#8A8FA3'; rr(sx - .5, KY - .6, 1.0, .4, .08); ctx.fill();
    ctx.fillStyle = '#5DA9E9'; rr(sx - .2, KY - .55, .62, .26, .06); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 3; i++) { circ(sx - .05 + i * .16 + Math.sin(time * 2 + i) * .02, KY - .44 + (i % 2) * .05, .05); ctx.fill(); }
    ctx.fillStyle = '#C9CDD8'; rr(sx + .26, KY - .82, .06, .3, .03); ctx.fill(); rr(sx + .1, KY - .84, .22, .06, .03); ctx.fill();
    for (let i = 0; i < Math.min(K.dirty, 6); i++) { plate(sx - .36, KY - .42 - i * .06, .13, null); }
    if (K.dirty > 0) { ctx.fillStyle = '#9A6440'; circ(sx - .38, KY - .44 - Math.min(K.dirty, 6) * .06 + .05, .035); ctx.fill(); }
    ctx.font = '700 .2px Outfit, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 .17px Outfit, system-ui, sans-serif';
    ctx.fillStyle = K.clean ? 'rgba(20,20,20,.55)' : '#DB3833'; rr(sx - .48, KY - .17, .96, .24, .07); ctx.fill();
    ctx.fillStyle = '#F2EEE6'; ctx.fillText(K.clean + (K.clean === 1 ? ' limpo' : ' limpos'), sx, KY - .04);
    if (dw && K.dirty > 0) ring(sx + .55, KY - 1.0, .13, K.wash, '#5DA9E9');
  }
  // pratos prontos
  for (let i = 0; i < K.ready; i++) plate(COUNTER.x - .42 + (i % 3) * .42, KY - .47 - Math.floor(i / 3) * .13, .19, '#E8743B');
  if (D.aquario) { ctx.fillStyle = '#23252E'; rr(.5, KY - .98, 1.0, .42, .08); ctx.fill(); ctx.fillStyle = '#3BA7C9'; rr(.56, KY - .92, .88, .3, .05); ctx.fill(); const fx = 1 + Math.sin(time * .8) * .28; ctx.fillStyle = '#FFB347'; ell(fx, KY - .77, .09, .05); ctx.fill(); ctx.fillStyle = '#F27E9B'; ell(1.05 - Math.sin(time * .6) * .25, KY - .84, .06, .035); ctx.fill(); }
  if (D.vitrola) { const vx = 9.2, vy = H - 1.6; ctx.fillStyle = 'rgba(0,0,0,.25)'; ell(vx, vy + .35, .4, .12); ctx.fill(); ctx.fillStyle = '#7A4E2E'; rr(vx - .36, vy - .2, .72, .55, .08); ctx.fill(); ctx.fillStyle = '#141414'; ell(vx, vy - .1, .26, .15); ctx.fill(); ctx.fillStyle = '#DB3833'; ell(vx, vy - .1, .08, .05); ctx.fill(); ctx.fillStyle = '#FFC46B'; ctx.beginPath(); ctx.moveTo(vx + .22, vy - .25); ctx.lineTo(vx + .5, vy - .75); ctx.lineTo(vx + .1, vy - .6); ctx.fill(); const n = (time * .7) % 1; ctx.fillStyle = 'rgba(242,238,230,' + (1 - n) + ')'; circ(vx + .2 + n * .2, vy - .9 - n * .5, .05); ctx.fill(); }
  if (D.plantas) for (const [px, py] of [[.55, KY + .75], [W - .55, KY + .75], [.55, H - .5]]) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ell(px, py + .05, .24, .08); ctx.fill(); ctx.fillStyle = '#B5653A'; rr(px - .17, py - .26, .34, .3, .06); ctx.fill(); ctx.fillStyle = '#4FA86A'; circ(px, py - .46, .23); ctx.fill(); ctx.fillStyle = '#6BC585'; circ(px - .12, py - .56, .14); ctx.fill(); circ(px + .13, py - .5, .13); ctx.fill(); }
  // balcão da recepção
  if (S.up.host) { const hx = 1.6, hy = H - .55; ctx.fillStyle = '#7A4E2E'; rr(hx - .3, hy - .28, .6, .5, .08); ctx.fill(); ctx.fillStyle = '#D6A46E'; rr(hx - .34, hy - .34, .68, .16, .06); ctx.fill(); }
}
function drawTable(t) {
  const D = S.decor, s = t.pop, x = t.x, y = t.y;
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ell(x, y + .3, .68 * s, .16); ctx.fill();
  ctx.fillStyle = '#5E4027'; ctx.fillRect(x - .5, y, .1, .3); ctx.fillRect(x + .4, y, .1, .3);
  if (D.toalhas) {
    ctx.fillStyle = '#F2EEE6'; rr(x - .66 * s, y - .36, 1.32 * s, .62, .14); ctx.fill();
    ctx.save(); rr(x - .66 * s, y - .36, 1.32 * s, .62, .14); ctx.clip(); ctx.fillStyle = hsl(ST.hue, 60, 55, .55);
    for (let i = -4; i <= 4; i += 2) ctx.fillRect(x + i * .16 - .08, y - .36, .16, .62);
    for (let j = 0; j < 4; j += 2) ctx.fillRect(x - .66, y - .36 + j * .16, 1.32, .16);
    ctx.restore();
  } else {
    ctx.fillStyle = '#C8935D'; rr(x - .64 * s, y - .34, 1.28 * s, .6, .14); ctx.fill();
    ctx.fillStyle = '#DDAA72'; rr(x - .64 * s, y - .34, 1.28 * s, .46, .14); ctx.fill();
  }
  if (D.flores) { ctx.fillStyle = '#62D2C3'; rr(x + .36, y - .3, .12, .16, .03); ctx.fill(); ctx.fillStyle = '#F27E9B'; circ(x + .42, y - .36, .08); ctx.fill(); ctx.fillStyle = '#FFC46B'; circ(x + .42, y - .36, .03); ctx.fill(); }
  if (t.state === 'eating') plate(x, y - .1, .24, '#E8743B');
  if (t.state === 'food') plate(x, y - .1, .24, null);
  if (t.state === 'order') { ctx.fillStyle = '#FFF6D8'; rr(x - .14, y - .24, .28, .3, .03); ctx.fill(); ctx.fillStyle = hsl(ST.hue, 45, 45); ctx.fillRect(x - .09, y - .18, .18, .04); }
  if (t.state === 'dirty') {
    plate(x - .2, y - .1, .22, null); ctx.fillStyle = '#9A6440'; circ(x - .24, y - .12, .04); ctx.fill(); circ(x - .14, y - .08, .03); ctx.fill();
    const b = Math.abs(Math.sin(time * 4 + t.i)) * .05;
    ctx.fillStyle = '#C98F1E'; ell(x + .28, y - .06 - b, .15, .09); ctx.fill(); ctx.fillStyle = '#FFC46B'; ell(x + .28, y - .1 - b, .15, .09); ctx.fill(); ctx.fillStyle = '#FFE1A8'; ell(x + .25, y - .12 - b, .06, .03); ctx.fill();
  }
}
const custLook = c => ({ body: c.body, size: c.size, scarf: c.acc < 2 ? c.shirt : null, hat: c.vip ? 'crown' : c.acc === 2 ? 'beanie' : c.acc === 3 ? 'flower' : c.acc === 1 ? 'band' : null, band: c.shirt, moving: c.moving, ph: c.ph, face: c.face, angry: c.angry, sit: c.state === 'sit' });
const staffLook = s => s.role === 'host' ? { body: '#463C58', scarf: '#B58CFF', hat: 'band', band: '#FFC46B', moving: s.moving, ph: s.ph, face: s.face }
  : s.role === 'busser' ? { body: '#2C4650', apron: '#62D2C3', moving: s.moving, ph: s.ph, face: s.face }
  : { body: '#23252E', bow: ['#FFC46B', '#62D2C3', '#F27E9B'][+s.id.slice(-1) || 0], moving: s.moving, ph: s.ph, face: s.face, carry: s.carry, tickets: s.tickets };

function draw() {
  layout();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#12141B'; ctx.fillRect(0, 0, cw, ch);
  ctx.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy);
  const H = viewH;
  drawRoom(H);
  // objetos e gente, de cima para baixo
  const L = [];
  for (const t of tables) L.push({ y: t.y, f: () => drawTable(t) });
  for (const c of custs) L.push({ y: c.state === 'sit' ? c.table.y - .01 : c.y, f: () => person(c.x, c.y, custLook(c)) });
  for (const s of staff) if (s.role !== 'cook' && s.role !== 'dish') L.push({ y: s.y, f: () => person(s.x, s.y, staffLook(s)) });
  L.push({ y: P.y, f: () => person(P.x, P.y, { me: true, body: '#2B3350', scarf: '#DB3833', hat: 'cap', size: 1.08, moving: P.moving, ph: P.ph, face: P.face, carry: P.carry, tickets: P.tickets }) });
  L.sort((a, b) => a.y - b.y);
  for (const o of L) o.f();
  // luzes e lustres por cima
  if (S.decor.luzes) { ctx.strokeStyle = 'rgba(242,238,230,.35)'; ctx.lineWidth = .03; ctx.beginPath(); ctx.moveTo(0, KY + .25); ctx.quadraticCurveTo(W / 2, KY + .8, W, KY + .25); ctx.stroke(); for (let i = 1; i < 10; i++) { const u = i / 10, bx = u * W, by = KY + .25 + 1.1 * u * (1 - u); ctx.fillStyle = ['#FFC46B', '#F27E9B', '#62D2C3'][i % 3]; ctx.globalAlpha = .75 + .25 * Math.sin(time * 3 + i); circ(bx, by + .06, .08); ctx.fill(); } ctx.globalAlpha = 1; }
  if (S.decor.lustres) for (const lx of [2.5, 7.5]) { const ly = KY + 1.3; const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 1.6); g.addColorStop(0, 'rgba(255,214,140,.28)'); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; circ(lx, ly, 1.6); ctx.fill(); ctx.fillStyle = '#FFC46B'; ell(lx, ly, .3, .1); ctx.fill(); ctx.fillStyle = '#FFE9BF'; circ(lx, ly + .07, .09); ctx.fill(); }
  { const f = dayFrac(), dusk = phase === 'open' ? clamp((f - .75) / .25, 0, 1) : 1, night = phase === 'open' ? 0 : clamp(closeT / 6, 0, 1);
    if (dusk > 0) { ctx.save(); rr(0, 0, W, H, .35); ctx.clip(); ctx.fillStyle = 'rgba(255,150,70,' + (.1 * dusk * (1 - night)) + ')'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(18,22,60,' + (.26 * night) + ')'; ctx.fillRect(0, 0, W, H);
      if (night > 0) for (const t of tables) { const g = ctx.createRadialGradient(t.x, t.y - .2, 0, t.x, t.y - .2, 1.3); g.addColorStop(0, 'rgba(255,214,140,' + (.22 * night) + ')'); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; circ(t.x, t.y - .2, 1.3); ctx.fill(); }
      ctx.restore(); } }
  // paciência e balões
  for (const c of custs) {
    if (c.state === 'queue' && c.arrived) { ctx.fillStyle = 'rgba(20,20,20,.55)'; rr(c.x - .25, c.y - 1.08, .5, .1, .05); ctx.fill(); ctx.fillStyle = patCol(c.p); rr(c.x - .25, c.y - 1.08, .5 * clamp(c.p, 0, 1), .1, .05); ctx.fill(); }
    else if (c.state === 'sit' && c.table.state === 'order') bubble(c.x, c.y - 1.35, 'order', c.p);
    else if (c.state === 'sit' && c.table.state === 'food') bubble(c.x, c.y - 1.35, 'food', c.p);
  }
  // anel da tarefa em andamento
  if (P.act && !P.act.cook) ring(P.act.x, P.act.y + (P.act.ry || -.05), .5, P.prog, '#F2EEE6');
  // seta da dica
  if (hintCur && hintCur.x != null) { const b = Math.sin(time * 6) * .1, hx = hintCur.x, hy = hintCur.y - 1.0 + b - (P.act ? .3 : 0); ctx.fillStyle = '#DB3833'; ctx.beginPath(); ctx.moveTo(hx - .22, hy - .3); ctx.lineTo(hx + .22, hy - .3); ctx.lineTo(hx, hy); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#F2EEE6'; ctx.lineWidth = .05; ctx.lineJoin = 'round'; ctx.stroke(); }
  // textos que sobem
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const f of floats) { const a = clamp(1.3 - f.t, 0, 1); ctx.globalAlpha = a; ctx.font = '700 .36px Outfit, system-ui, sans-serif'; ctx.lineWidth = .08; ctx.strokeStyle = 'rgba(18,20,27,.85)'; ctx.lineJoin = 'round'; ctx.strokeText(f.txt, f.x, f.y - f.t * .8); ctx.fillStyle = f.col; ctx.fillText(f.txt, f.x, f.y - f.t * .8); }
  ctx.globalAlpha = 1;
  // controle na tela
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (joy.on) { ctx.fillStyle = 'rgba(242,238,230,.1)'; circ(joy.bx, joy.by, 46); ctx.fill(); ctx.strokeStyle = 'rgba(242,238,230,.25)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = 'rgba(242,238,230,.55)'; circ(joy.bx + joy.x * 40, joy.by + joy.y * 40, 20); ctx.fill(); }
}

/* ===================== Entrada ===================== */
const joy = { on: false, id: null, bx: 0, by: 0, x: 0, y: 0 };
const keys = {};
function pt(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
cv.addEventListener('pointerdown', e => { audio(); if (joy.on) return; const p = pt(e); joy.on = true; joy.id = e.pointerId; joy.bx = p.x; joy.by = p.y; joy.x = joy.y = 0; try { cv.setPointerCapture(e.pointerId); } catch (er) {} e.preventDefault(); });
cv.addEventListener('pointermove', e => { if (!joy.on || e.pointerId !== joy.id) return; const p = pt(e); let dx = (p.x - joy.bx) / 40, dy = (p.y - joy.by) / 40; const m = Math.hypot(dx, dy); if (m > 1.35) { const k = (m - 1.35) / m; joy.bx += dx * k * 40; joy.by += dy * k * 40; } if (m > 1) { dx /= m; dy /= m; } if (m < .15) dx = dy = 0; joy.x = dx; joy.y = dy; });
const joyEnd = e => { if (e.pointerId !== joy.id) return; joy.on = false; joy.x = joy.y = 0; };
cv.addEventListener('pointerup', joyEnd); cv.addEventListener('pointercancel', joyEnd);
cv.addEventListener('contextmenu', e => e.preventDefault());
const KEYMAP = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down' };
window.addEventListener('keydown', e => {
  if (e.target && e.target.tagName === 'INPUT') return;
  const k = KEYMAP[e.key];
  if (k) { keys[k] = true; e.preventDefault(); audio(); return; }
  if (e.key === 'Escape') { if (!$('rank').hidden) closeRank(); else if (!$('sheet').hidden) closeShop(); else if (!$('menu').hidden) closeMenu(); else if (running()) openMenu(); }
  if ((e.key === 'l' || e.key === 'L') && running()) openShop();
});
window.addEventListener('keyup', e => { const k = KEYMAP[e.key]; if (k) keys[k] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; joy.on = false; joy.x = joy.y = 0; });

/* ===================== Interface ===================== */
let hudDirty = true, hintCur = null, hintTxt = '', toastT = 0, tab = 'equipe', resetArm = 0;
const modalOpen = () => !$('start').hidden || !$('menu').hidden || !$('arrive').hidden || !$('dayEnd').hidden || !$('rank').hidden;
const running = () => !modalOpen() && $('sheet').hidden && !document.hidden && phase !== 'closed';
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2400); }
function anyAffordable() {
  for (const id in UPS) if ((!UPS[id].hard || S.hard) && S.up[id] < UPS[id].base.length && S.money >= upCost(id)) return true;
  for (const d of DECOR) if (lv(d[0]) < decorCap(d[0]) && S.money >= decorCost(d[0])) return true;
  for (const k in PERKS) if (S.perks[k] < PERKS[k].max && S.selos >= PERKS[k].cost(S.perks[k])) return true;
  return false;
}
let lastMoney = -1;
function hud() {
  if (!hudDirty) return; hudDirty = false;
  const g = goal(), done = S.stars >= g;
  $('stName').textContent = (S.n + 1) + 'ª estação · ' + ST.nome;
  $('goalBar').style.width = clamp(S.stars / g * 100, 0, 100) + '%';
  $('goalBar').parentNode.classList.toggle('done', done);
  $('goalTxt').textContent = '★ ' + fmt(S.stars) + '/' + fmt(g);
  $('combo').textContent = S.combo >= 3 ? '×' + S.combo + ' seguidos' : '';
  const m = $('money'); m.textContent = money$(S.money);
  if (S.money > lastMoney && lastMoney >= 0) { m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop'); }
  lastMoney = S.money;
  $('shopDot').hidden = !anyAffordable();
  if (done && $('btnGo').hidden && running()) { toast('Meta batida! Toque em Embarcar para seguir viagem'); sfx.buy(); }
  $('btnGo').hidden = !done;
  if (!$('sheet').hidden) { $('sheetMoney').textContent = money$(S.money); $('sheetSelos').textContent = S.selos + (S.selos === 1 ? ' selo' : ' selos'); }
}
function pips(l, n) { let h = '<span class="tb-pips">'; for (let i = 0; i < n; i++) h += '<i' + (i < l ? ' class="on"' : '') + '></i>'; return h + '</span>'; }
function renderShop() {
  for (const b of document.querySelectorAll('.tb-tabs button')) { const on = b.dataset.tab === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }
  $('sheetMoney').textContent = money$(S.money); $('sheetSelos').textContent = S.selos + (S.selos === 1 ? ' selo' : ' selos');
  let h = '';
  if (tab === 'equipe' || tab === 'melhorias') {
    h += '<p class="tb-note">' + (tab === 'equipe' ? 'Cada contratado assume um posto e trabalha sozinho.' : 'Melhorias que fazem o salão render mais.') + '</p>';
    for (const id in UPS) {
      const u = UPS[id]; if (u.tab !== tab || (u.hard && !S.hard)) continue;
      const l = S.up[id], max = u.base.length, full = l >= max;
      const nome = (u.nomes && u.nomes[l]) || u.nome, desc = Array.isArray(u.desc) ? u.desc[Math.min(l, max - 1)] : u.desc;
      h += '<div class="tb-row"><div class="tb-row-t"><div class="tb-row-n">' + esc(nome) + pips(l, max) + '</div><div class="tb-row-d">' + esc(full ? 'No máximo nesta estação.' : desc) + '</div></div>' +
        (full ? '<button class="tb-buy done" disabled>Completo</button>' : '<button class="tb-buy" data-up="' + id + '"' + (S.money >= upCost(id) ? '' : ' disabled') + '>' + money$(upCost(id)) + '</button>') + '</div>';
    }
    if (tab === 'equipe') {
      h += '<div class="tb-trip tb-rede"><h3>Rede Zero Grau<span class="tb-lv">' + esc(titulo()) + '</span></h3>';
      if (S.n < 1) h += '<p>Cada cidade que você deixa vira uma filial. Nas filiais dá para contratar <b>sem limite</b>, e todo funcionário manda lucro no fim de cada dia. Embarque para abrir a primeira.</p>';
      else {
        const m = redeMax(), prox = TITULOS.find(t => t[0] > crewCount());
        h += '<p><b>' + fmt(S.rede) + '</b> ' + (S.rede === 1 ? 'funcionário' : 'funcionários') + ' em ' + S.n + (S.n === 1 ? ' filial' : ' filiais') + ' · lucro de <b>' + money$(redeProfit()) + '</b> por dia (' + money$(redeEach()) + ' cada). Quanto melhor o seu melhor dia de salão numa cidade, mais cada um rende na seguinte.' + (prox ? ' Faltam <b>' + fmt(prox[0] - crewCount()) + '</b> para virar ' + esc(prox[1]) + '.' : '') + '</p>' +
          '<div class="tb-redebtns">' + [1, 10, 100].map(q => '<button class="tb-buy" data-rede="' + q + '"' + (S.money >= redeCost(q) && S.rede + q <= REDE_MAX ? '' : ' disabled') + '>+' + q + '<small>' + money$(redeCost(q)) + '</small></button>').join('') +
          '<button class="tb-buy" data-rede="max"' + (m > 0 ? '' : ' disabled') + '>Máx' + '<small>' + (m > 0 ? '+' + fmt(m) : 'sem saldo') + '</small></button></div>';
      }
      h += '</div>';
    }
  } else if (tab === 'enfeites') {
    h += '<p class="tb-note">Itens especiais valem <b>para sempre</b> e viajam com você. Cada nível soma mais uma vez o efeito. Os de níveis sem fim liberam níveis novos conforme você avança na linha, e o preço deles acompanha o tamanho do seu negócio.</p>';
    for (const [id, nome, , , max, desc] of DECOR) {
      const l = lv(id), full = l >= max, wait = !full && l >= decorCap(id), c = full ? 0 : decorCost(id);
      h += '<div class="tb-row' + (l ? ' own' : '') + '"><div class="tb-row-t"><div class="tb-row-n">' + esc(nome) + (max === Infinity ? (l ? '<span class="tb-lv">nível ' + l + '</span>' : '') : pips(l, max)) + '</div><div class="tb-row-d">' + esc(desc) + (wait ? (decorCap(id) ? ' Mais níveis adiante na linha.' : ' À venda a partir da 4ª estação.') : '') + '</div></div>' +
        (full ? '<button class="tb-buy done" disabled>Completo</button>' : wait ? '<button class="tb-buy done" disabled>' + (l ? 'Nível ' + l : 'Em breve') + '</button>' : '<button class="tb-buy" data-decor="' + id + '"' + (S.money >= c ? '' : ' disabled') + '>' + money$(c) + '</button>') + '</div>';
    }
  } else {
    const g = goal(), done = S.stars >= g, nx = station(S.n + 1), tk = ticket(), pode = done && S.money >= tk;
    h += '<div class="tb-trip"><h3>' + esc(ST.nome) + ' · ' + esc(ST.mod.nome) + '</h3><p>' + esc(ST.mod.desc) + '</p>' +
      '<h3>Próxima parada: ' + esc(nx.nome) + '</h3><p>Lá os clientes pagam <b>o dobro</b>' + (S.n ? ' e as filiais passam a render conforme o seu melhor dia aqui' : '') + '. ' + esc(ST.nome) + ' vira ' + (S.n ? 'mais uma' : 'sua primeira') + ' filial. Seu dinheiro vai junto: você paga a passagem de <b>' + money$(tk) + '</b> e monta o salão novo. Passagem e custos de lá acompanham o tamanho do seu negócio. ' + (done
        ? 'Meta batida: ao embarcar você recebe <b>' + selosGain() + ' selos</b>. Ficar mais tempo aqui aumenta os selos (até 6 a mais).'
        : 'Junte <b>' + fmt(g) + ' estrelas</b> de renome para liberar a viagem (faltam ' + fmt(g - S.stars) + ').') + '</p>' +
      '<button class="tb-btn tb-gobtn" id="btnDepart"' + (pode ? '' : ' disabled') + '>' + (!done ? 'Meta: ★ ' + fmt(S.stars) + '/' + fmt(g) : pode ? 'Embarcar · ' + money$(tk) : 'Passagem: faltam ' + money$(tk - S.money)) + '</button></div>';
    h += '<div class="tb-trip tb-metas"><h3>Metas da estação<span class="tb-lv">+1 selo cada</span></h3>' + metaDefs().map((m, i) => '<div class="tb-meta' + (S.metas[i] ? ' ok' : '') + '"><i></i><span>' + esc(m.txt) + '</span></div>').join('') + '</div>';
    { const full = S.radio >= RADIO_MAX, c = radioCost();
      h += '<div class="tb-row"><div class="tb-row-t"><div class="tb-row-n">Anúncio no rádio' + pips(S.radio, RADIO_MAX) + '</div><div class="tb-row-d">' + (full ? 'A cidade já ouviu o bastante por aqui.' : 'A cidade inteira comenta: +' + fmt(radioStars()) + ' estrelas de renome na hora. Cada anúncio custa o dobro do anterior.') + '</div></div>' +
        (full ? '<button class="tb-buy done" disabled>Completo</button>' : '<button class="tb-buy" data-radio="1"' + (S.money >= c ? '' : ' disabled') + '>' + money$(c) + '</button>') + '</div>'; }
    h += '<p class="tb-note">Selos valem para sempre. Use nas vantagens abaixo.</p>';
    for (const k in PERKS) {
      const p = PERKS[k], l = S.perks[k], full = l >= p.max, c = full ? 0 : p.cost(l);
      h += '<div class="tb-row"><div class="tb-row-t"><div class="tb-row-n">' + esc(p.nome) + (p.max === Infinity ? (l ? '<span class="tb-lv">nível ' + l + '</span>' : '') : pips(l, p.max)) + '</div><div class="tb-row-d">' + esc(p.desc(l)) + '</div></div>' +
        (full ? '<button class="tb-buy done" disabled>Completo</button>' : '<button class="tb-buy selo" data-perk="' + k + '"' + (S.selos >= c ? '' : ' disabled') + '>' + c + (c === 1 ? ' selo' : ' selos') + '</button>') + '</div>';
    }
  }
  $('list').innerHTML = h;
}
function openShop(t) { if (modalOpen()) return; if (t) tab = t; $('sheet').hidden = false; renderShop(); $('list').scrollTop = 0; }
function closeShop() { $('sheet').hidden = true; last = 0; if (phase === 'closed') showDayEnd(); }
function showDayEnd() {
  const day = S.day - 1, rows = [['Clientes atendidos', D.served], ['Foram embora', D.lost], ['Gorjetas', money$(D.tips)], ['Estrelas', '★ ' + D.stars], ['Faturamento do dia', money$(D.money)]];
  if (D.bonus) rows.push(['Bônus: ninguém foi embora', '+' + money$(D.bonus)]);
  if (D.rede) rows.push(['Lucro das filiais', '+' + money$(D.rede)]);
  $('deTitle').textContent = 'Dia ' + day + ' encerrado';
  $('deRows').innerHTML = rows.map(r => '<div><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>').join('');
  const falta = metaDefs().find((m, i) => !S.metas[i]);
  $('deTip').textContent = (D.rec ? 'Recorde da casa nesta cidade! ' : '') + (S.stars >= goal() ? 'Meta de renome batida: você já pode embarcar' + (S.money >= ticket() ? '.' : ' quando juntar a passagem de ' + money$(ticket()) + '.') : 'Você tem ' + money$(S.money) + ' para contratar e melhorar a casa.') + (falta ? ' Meta da estação: ' + falta.txt.charAt(0).toLowerCase() + falta.txt.slice(1) + ' (+1 selo).' : '');
  if (D.bonus && !silent) sfx.buy();
  $('btnDeShop').innerHTML = 'Loja' + (anyAffordable() ? '<b></b>' : '');
  $('btnDeGo').hidden = S.stars < goal();
  $('btnDeNext').textContent = 'Abrir o dia ' + S.day;
  $('dayEnd').hidden = false; hudDirty = true;
}
function dayShop(t) { $('dayEnd').hidden = true; openShop(t); }
function nextDay() { $('dayEnd').hidden = true; startDay(); last = 0; }
function openMenu() {
  $('menuTitle').textContent = ST.nome;
  $('menuStats').textContent = titulo() + ' · ' + fmt(crewCount()) + (crewCount() === 1 ? ' funcionário' : ' funcionários') + ' · ' + (S.n + 1) + 'ª estação da linha · ' + fmt(S.total.served) + ' clientes atendidos' + (S.total.lost ? ' · ' + fmt(S.total.lost) + ' foram embora' : '') + '. O jogo salva sozinho neste aparelho; ao voltar, você continua do começo do dia em que parou.';
  $('btnSound').textContent = S.mute ? 'Som desligado' : 'Som ligado';
  $('btnHard').textContent = 'Modo desafio: ' + (S.hard ? 'ligado' : 'desligado');
  resetArm = 0; $('btnReset').textContent = 'Recomeçar do zero';
  $('sheet').hidden = true; $('menu').hidden = false; save();
}
function closeMenu() { $('menu').hidden = true; last = 0; }
function buyUp(id) {
  if (S.up[id] >= UPS[id].base.length) return; const c = upCost(id); if (S.money < c) return;
  S.money -= c; S.up[id]++; if (id === 'tables') K.clean++; syncTables(); syncStaff(false);
  sfx.buy(); buzz(12); hudDirty = true; save(); renderShop();
  toast(id === 'tables' && S.up.tables === 3 ? 'Salão ampliado!' : UPS[id].tab === 'equipe' ? UPS[id].nome + (S.up[id] > 1 && id !== 'waiter' ? ' melhorou' : ' contratado') : UPS[id].nome + ': nível ' + S.up[id]);
}
function buyDecor(id) {
  const d = DECOR.find(x => x[0] === id); if (!d || lv(id) >= decorCap(id)) return; const c = decorCost(id); if (S.money < c) return;
  S.money -= c; S.decor[id] = lv(id) + 1; if (CAP[id]) S.dc[id] = (S.dc[id] || 0) + 1; sfx.buy(); buzz(20); hudDirty = true; save(); renderShop(); toast(d[1] + (lv(id) > 1 ? ': nível ' + lv(id) + '. ' : ' na casa. ') + d[5]);
}
function buyRede(q) {
  if (S.n < 1) return; const m = q === 'max' ? redeMax() : Math.min(+q, REDE_MAX - S.rede); if (!(m > 0)) return; const c = redeCost(m); if (S.money < c) return;
  const antes = titulo(); S.money -= c; S.rede += m; sfx.buy(); buzz(12); hudDirty = true; save(); renderShop();
  toast(titulo() !== antes ? 'Novo título: ' + titulo() : '+' + fmt(m) + (m === 1 ? ' funcionário' : ' funcionários') + ' nas filiais');
}
function buyRadio() {
  if (S.radio >= RADIO_MAX) return; const c = radioCost(); if (S.money < c) return;
  const st = radioStars(); S.money -= c; S.radio++; S.stars += st; S.total.stars += st;
  sfx.buy(); buzz(12); hudDirty = true; save(); renderShop(); toast('Anúncio no ar: +' + fmt(st) + ' estrelas de renome');
}
function buyPerk(k) {
  const p = PERKS[k], l = S.perks[k]; if (l >= p.max) return; const c = p.cost(l); if (S.selos < c) return;
  S.selos -= c; S.perks[k]++; applyCrew(); syncStaff(false); sfx.buy(); hudDirty = true; save(); renderShop(); toast(p.nome + ' melhorou');
}
function applyCrew() {
  if (S.perks.equipe >= 1 && !S.up.cook) S.up.cook = 1;
  if (S.perks.equipe >= 2 && !S.up.busser) S.up.busser = 1;
  if (S.perks.equipe >= 3 && !S.up.host) S.up.host = 1;
}
function depart() {
  const tk = ticket(); if (S.stars < goal() || S.money < tk) return;
  const g = selosGain(), antiga = ST.nome; S.money -= tk;
  S.base = S.best; S.baseS = S.bestS; S.best = 0; S.bestS = 0; S.radio = 0; S.dc = {}; S.metas = [0, 0, 0];
  S.selos += g; S.n++; S.cm = cmNow(); S.day = 1; S.stars = 0; S.served = 0; S.combo = 0;
  for (const k in S.up) S.up[k] = 0;
  applyCrew();
  ST = station(S.n); S.money += nice(40 * S.perks.bagagem * S.cm);
  resetWorld(); save(); rankSend(); hudDirty = true; lastMoney = -1;
  $('sheet').hidden = true; $('dayEnd').hidden = true;
  $('arrKicker').textContent = (S.n + 1) + 'ª estação da linha';
  $('arrName').textContent = ST.nome;
  $('arrMod').textContent = 'Aqui os clientes pagam o dobro. ' + antiga + ' virou filial' + (S.rede ? ' e a rede agora rende ' + money$(redeProfit()) + ' por dia' : ': contrate para ela em Loja › Equipe') + '. ' + ST.mod.nome + ': ' + ST.mod.desc;
  $('arrSelos').textContent = '+' + g + ' selos · você tem ' + S.selos + '. Gaste em Loja › Viagem.';
  $('arrive').hidden = false; sfx.whistle();
}

$('list').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.up) buyUp(b.dataset.up); else if (b.dataset.decor) buyDecor(b.dataset.decor); else if (b.dataset.perk) buyPerk(b.dataset.perk); else if (b.dataset.rede) buyRede(b.dataset.rede); else if (b.dataset.radio) buyRadio(); else if (b.id === 'btnDepart') depart();
});
document.querySelector('.tb-tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.tab; renderShop(); $('list').scrollTop = 0; } });
$('btnShop').addEventListener('click', () => { audio(); openShop(); });
$('btnGo').addEventListener('click', () => openShop('viagem'));
$('btnCloseShop').addEventListener('click', closeShop);
$('btnMenu').addEventListener('click', openMenu);
$('btnResume').addEventListener('click', closeMenu);
$('btnSave').addEventListener('click', () => { save(); closeMenu(); toast('Progresso salvo neste aparelho'); });
$('btnEnd').addEventListener('click', () => { if (phase !== 'open' || !running()) return; phase = 'closing'; closeT = 0; hudDirty = true; toast('Portas fechadas. Atenda quem ainda está na casa.'); sfx.whistle(); });
$('btnSound').addEventListener('click', () => { S.mute = !S.mute; $('btnSound').textContent = S.mute ? 'Som desligado' : 'Som ligado'; if (!S.mute) { audio(); sfx.tick(); } save(); });
$('btnHard').addEventListener('click', () => {
  S.hard = !S.hard; K.dirty = 0; K.wash = 0; K.clean = Math.max(0, plateTotal() - K.ready - P.carry - staff.reduce((a, w) => a + (w.carry || 0), 0) - tables.filter(t => t.state === 'eating' || t.state === 'dirty').length); syncStaff(false); save(); hudDirty = true;
  $('btnHard').textContent = 'Modo desafio: ' + (S.hard ? 'ligado' : 'desligado');
  toast(S.hard ? 'Modo desafio: lave a louça na pia. Gorjetas 25% maiores.' : 'Modo desafio desligado');
});
$('btnReset').addEventListener('click', () => {
  if (Date.now() - resetArm > 4000) { resetArm = Date.now(); $('btnReset').textContent = 'Toque de novo para apagar tudo'; return; }
  const mute = S.mute, hard = S.hard; S = fresh(); S.mute = mute; S.hard = hard; S.started = true; movedOnce = false; resetWorld(); save(); hudDirty = true; lastMoney = -1; closeMenu(); toast('Jogo recomeçado');
});
$('btnPlay').addEventListener('click', () => { audio(); S.started = true; $('start').hidden = true; $('start').classList.remove('on'); last = 0; save(); });
$('btnArrive').addEventListener('click', () => { $('arrive').hidden = true; last = 0; });

/* ===================== Ranking online ===================== */
/* Pontuação: renome total (todas as estrelas já ganhas). O servidor guarda apelido, pontos e estação; nada mais. */
const RANK_URL = 'https://script.google.com/macros/s/AKfycbwHPK74IpZCh7YILu8zVk9ewulZBfnmqOqom_0v--9WjDS3-2bROc6lVITcXm7w1eQSeg/exec';
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const cleanName = v => String(v || '').replace(/[^\p{L}\p{N} ._\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12).toUpperCase();
const RK = { rows: null, me: null, state: '', name: cleanName(lsGet('zg_nome')), uid: '', sent: -1 };
(function () {
  let u = lsGet('zg_uid') || '';
  if (!/^[a-z0-9]{12,32}$/.test(u)) {
    try { u = Array.from(crypto.getRandomValues(new Uint8Array(14)), b => (b % 36).toString(36)).join(''); } catch (e) { u = ''; while (u.length < 14) u += Math.floor(Math.random() * 36).toString(36); }
    lsSet('zg_uid', u);
  }
  RK.uid = u;
})();
function rankCall(q) {
  const ctl = typeof AbortController === 'function' ? new AbortController() : null, tm = setTimeout(() => { if (ctl) ctl.abort(); }, 12000);
  return fetch(RANK_URL + '?' + q + '&id=' + RK.uid + '&_=' + Date.now(), { signal: ctl ? ctl.signal : undefined }).then(r => r.json()).then(j => {
    clearTimeout(tm);
    if (!j || !Array.isArray(j.rows)) throw new Error('resp');
    RK.rows = j.rows.slice(0, 100).map(v => ({ n: cleanName(v.n) || 'ANÔNIMO', s: Math.max(0, Math.floor(Number(v.s) || 0)), e: Math.max(1, Math.floor(Number(v.e) || 1)), me: !!v.me }));
    RK.me = j.me && j.me.pos ? { pos: Math.floor(j.me.pos), s: Math.floor(Number(j.me.s) || 0) } : null;
    RK.state = j.ok === false ? 'recusado' : 'ok'; rankRender(); return j;
  }).catch(e => { clearTimeout(tm); RK.state = 'offline'; rankRender(); });
}
function rankSend(force) {
  if (!RK.name || silent) return Promise.resolve();
  if (!force && RK.sent === S.total.stars) return Promise.resolve();
  RK.sent = S.total.stars;
  return rankCall('a=save&n=' + encodeURIComponent(RK.name) + '&s=' + S.total.stars + '&e=' + (S.n + 1));
}
function rankRender() {
  if ($('rank').hidden) return;
  $('rkMine').textContent = 'Seu renome total: ★ ' + fmt(S.total.stars) + ' · ' + (S.n + 1) + 'ª estação' + (RK.me ? ' · ' + RK.me.pos + 'º lugar' : '');
  $('rkState').textContent = RK.state === 'offline' ? 'Sem conexão agora. Seu progresso continua salvo no aparelho.' : RK.state === 'recusado' ? 'O servidor não aceitou esta pontuação agora. Tente de novo mais tarde.' : !RK.rows ? 'Carregando…' : !RK.rows.length ? 'Ninguém no ranking ainda. Seja o primeiro.' : RK.name ? '' : 'Escolha um apelido para entrar no ranking.';
  $('rkList').innerHTML = (RK.rows || []).map((r, i) => '<div class="tb-rk' + (r.me ? ' me' : '') + '"><i>' + (i + 1) + '</i><span>' + esc(r.n) + '</span><em>' + r.e + 'ª est.</em><b>★ ' + fmt(r.s) + '</b></div>').join('');
}
function openRank() {
  $('rank').hidden = false; $('rkName').value = RK.name; RK.state = RK.rows ? RK.state : ''; rankRender();
  if (RK.name) rankSend(true); else rankCall('a=top');
}
function closeRank() { $('rank').hidden = true; last = 0; }
$('rkForm').addEventListener('submit', e => {
  e.preventDefault();
  const n = cleanName($('rkName').value); if (!n) { $('rkName').focus(); return; }
  RK.name = n; lsSet('zg_nome', n); $('rkName').value = n; $('rkName').blur(); RK.state = ''; rankRender(); rankSend(true);
});
for (const id of ['btnRankStart', 'btnRankMenu', 'btnRankDay']) $(id).addEventListener('click', openRank);
$('btnRankClose').addEventListener('click', closeRank);
$('btnDeShop').addEventListener('click', () => dayShop());
$('btnDeGo').addEventListener('click', () => dayShop('viagem'));
$('btnDeNext').addEventListener('click', () => { audio(); nextDay(); });

/* ===================== Laço ===================== */
const SPEEDS = [1, 2, 4, 8];
let last = 0, saveT = 0, dayStr = '', speed = SPEEDS.includes(+lsGet('zg_vel')) ? +lsGet('zg_vel') : 1;
function speedBtn() { const b = $('btnSpeed'); b.textContent = speed + '×'; b.classList.toggle('on', speed > 1); b.setAttribute('aria-label', 'Velocidade do jogo: ' + speed + ' vezes'); }
$('btnSpeed').addEventListener('click', () => { speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]; lsSet('zg_vel', speed); speedBtn(); toast(speed > 1 ? 'Tempo ' + speed + '× mais rápido' : 'Tempo normal'); });
speedBtn();
function tickUI(dt) {
  hud();
  const left = Math.max(0, Math.ceil(dayLen() - dayT)), ds = 'Dia ' + (phase === 'closed' ? S.day - 1 : S.day) + (phase === 'open' ? ' · ' + Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2) : phase === 'closing' ? ' · fechando' : ' · encerrado');
  $('btnEnd').hidden = phase !== 'open';
  if (ds !== dayStr) { dayStr = ds; $('dayTxt').textContent = ds; $('dayTxt').classList.toggle('end', phase !== 'open' || left <= 10); }
  const h = running() ? hintNow() : null; hintCur = h;
  const txt = h ? h.txt : '';
  if (txt !== hintTxt) { hintTxt = txt; const el = $('hint'); if (txt) el.textContent = txt; el.classList.toggle('on', !!txt); }
  saveT += dt; if (saveT > 5) { saveT = 0; save(); hudDirty = true; }
}
function loop(now) {
  requestAnimationFrame(loop);
  const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
  if (running()) for (let i = 0; i < speed; i++) step(dt); else { joy.on = false; joy.x = joy.y = 0; }
  tickUI(dt); draw();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); last = 0; });
window.addEventListener('pagehide', save);
window.addEventListener('resize', resize);
if (window.ResizeObserver) new ResizeObserver(resize).observe(frame);

/* brincadeira da tela inicial: o "servidor" vai trocando de nome */
const SERVERS = ['Zero Grau', 'Avalanche', 'Boreal', 'Aurora Boreal', 'Altitude', 'Deu Branco', 'Estalactite', 'Abominável', 'Friaca', 'Glacial', 'Granizo', 'Nevasca', 'Inverno', 'Geleira', 'Polo Sul', 'Freezer', 'Frapê'];
let srvI = 0;
setInterval(() => {
  const el = $('srv'); if (!el || $('start').hidden || document.hidden) return;
  el.classList.add('out');
  setTimeout(() => { srvI = (srvI + 1 + Math.floor(Math.random() * (SERVERS.length - 1))) % SERVERS.length; el.textContent = SERVERS[srvI]; el.classList.remove('out'); }, 300);
}, 2200);

load();
/* recompensa de retorno: meia hora fora vale um dia de lucro das filiais, até 8 dias */
(function () {
  const fora = Date.now() - S.seen; if (!S.seen || S.n < 1 || !S.rede || !(fora >= 18e5)) return;
  const dias = Math.min(8, Math.floor(fora / 18e5)), v = Math.floor(fin(dias * redeProfit())); if (!(v > 0)) return;
  addMoney(v); save(); const el = $('back'); if (el) { el.textContent = 'Enquanto você esteve fora, as filiais renderam ' + money$(v) + ' (' + dias + (dias === 1 ? ' dia' : ' dias') + ' de lucro).'; el.hidden = false; }
})();
resetWorld(); resize();
if (S.started) $('btnPlay').textContent = 'Continuar';
requestAnimationFrame(loop);
if ('serviceWorker' in navigator && !/^(localhost|127\.|\[::1\])/.test(location.hostname)) navigator.serviceWorker.register('./sw.js').catch(() => {});

if (DEBUG) window.__tb = {
  get S() { return S; }, get P() { return P; }, get K() { return K; }, get tables() { return tables; }, get custs() { return custs; }, get queue() { return queue; }, get staff() { return staff; },
  goal, upCost, decorCost, decorCap, lv, redeEach, radioCost, radioStars, buyRadio, metaDefs, payM, tipM, fmt, get speed() { return speed; }, ticket, redeProfit, redeCost, redeMax, buyRede, titulo, crewCount, selosGain, hintNow, save, playerAction, buyUp, buyDecor, buyPerk, depart, nextDay, price, dayLen, DECOR, UPS, PERKS, get keys() { return keys; }, get T() { return { PASS, STOVE, COUNTER, SINK, KY, W, roomH: roomH() }; }, canCook, trayCap, freeTable, resetWorld, get phase() { return phase; }, get D() { return D; }, get dayT() { return dayT; },
  // avança a simulação sem depender do relógio da aba
  run(sec, auto) { silent = true; const dt = 1 / 30; for (let t = 0; t < sec; t += dt) { if (auto) auto(); step(dt); } silent = false; hudDirty = true; tickUI(0); draw(); },
};
})();
