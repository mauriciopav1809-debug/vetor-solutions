// app/experience.js — Lógica pura da experiência v3.5 (sem DOM):
// - Física de agulha (mola criticamente amortecida + "travar" magnético suave ao afinar)
// - Estroboscópio opcional (fase contínua proporcional aos cents; congela em 0 c ao travar)
// - Histórico visual de cents em tempo real (buffer circular pré-alocado, zero alocação por quadro)
// - Afinação guiada corda a corda (inclusive Bordão -> Corda fina nos pares oitavados da Viola Caipira)
// - Gerenciador de Wake Lock (tela sempre acesa enquanto afina)
// - Vibração háptica segura (navigator.vibrate com fallback silencioso)

// ---------- 1. Física da agulha (spring-damper criticamente amortecido + snap magnético restrito à zona central) ----------
export class NeedlePhysics {
  constructor(opts = {}) {
    this.position = 0; // graus atuais
    this.velocity = 0; // graus / segundo
    this.target = 0;   // graus alvo
    this.stiffness = opts.stiffness ?? 260;  // ω² ≈ 260 -> resposta ágil ~100 ms
    this.damping = opts.damping ?? 31.5;     // ζ ≈ 0.98 (praticamente criticamente amortecido, sem oscilar)
    this.snapThresholdDeg = opts.snapThresholdDeg ?? 2.04; // ±1.5 cents (±2.04°) — P1-4 rev3.5
    this.locked = false;
  }

  setTarget(deg, { inTune = false, lockStrength = 0, deadzoneDeg = this.snapThresholdDeg } = {}) {
    const clamped = Math.max(-72, Math.min(72, Number.isFinite(deg) ? deg : 0));
    const dz = Number.isFinite(deadzoneDeg) ? Math.max(0, deadzoneDeg) : this.snapThresholdDeg;
    // P1-4 (rev3.5) CORRIGIDO: atração magnética atua SOMENTE na zona central (|deg| <= deadzoneDeg),
    // mantendo fidelidade geométrica da escala em toda a faixa verde fora de ±1,5 c!
    if (inTune && lockStrength > 0 && Math.abs(clamped) <= dz) {
      const pull = Math.max(0, Math.min(1, lockStrength));
      this.target = clamped * (1 - pull * 0.85);
      this.locked = pull >= 0.7;
    } else {
      this.target = clamped;
      this.locked = false;
    }
  }

  step(dtMs, { reducedMotion = false } = {}) {
    const dt = Math.min(0.05, Math.max(0.001, (Number.isFinite(dtMs) ? dtMs : 16.6) / 1000));
    if (reducedMotion) {
      const alpha = 1 - Math.exp(-dt / 0.045);
      this.position += (this.target - this.position) * alpha;
      this.velocity = 0;
      if (Math.abs(this.target - this.position) < 0.04) this.position = this.target;
      return this.position;
    }

    // Integração semi-implícita em 2 sub-passos para estabilidade numérica em qualquer taxa de quadros (30..120 Hz)
    const h = dt * 0.5;
    for (let s = 0; s < 2; s++) {
      const disp = this.position - this.target;
      const accel = -this.stiffness * disp - this.damping * this.velocity;
      this.velocity += accel * h;
      this.position += this.velocity * h;
    }

    if (Math.abs(this.target - this.position) < 0.03 && Math.abs(this.velocity) < 0.15) {
      this.position = this.target;
      this.velocity = 0;
    }
    return this.position;
  }

  reset(deg = 0) {
    this.position = deg;
    this.target = deg;
    this.velocity = 0;
    this.locked = false;
  }
}

// ---------- 2. Estroboscópio opcional (fase em 0..1) ----------
export class StrobeEngine {
  constructor() {
    this.phase = 0; // 0..1 (ciclo de padrão)
    this.speed = 0; // ciclos/s
  }

  // Avança fase proporcional aos cents (+ gira para direita, - para esquerda, 0 congela apenas dentro da zona central!)
  step(dtMs, cents, { active = false, inTune = false, locked = false, deadzoneCents = 1.5, reducedMotion = false } = {}) {
    const dt = Math.min(0.05, Math.max(0.001, (Number.isFinite(dtMs) ? dtMs : 16.6) / 1000));
    if (!active || !Number.isFinite(cents)) {
      // Desacelera suavemente até parar
      this.speed *= Math.exp(-dt * 10);
      if (Math.abs(this.speed) < 0.01) this.speed = 0;
      this.phase = ((this.phase + this.speed * dt) % 1 + 1) % 1;
      return this.phase;
    }

    // P1-4 (rev3.5) CORRIGIDO: congela somente quando afinado E dentro da zona morta central (<= deadzoneCents).
    // Fora da zona morta (ex.: +4.9c ou +7.9c), deriva proporcionalmente para permitir ajuste fino real!
    const dz = Number.isFinite(deadzoneCents) ? Math.max(0.5, deadzoneCents) : 1.5;
    const effectiveCents = (inTune && Math.abs(cents) <= dz) || (locked && Math.abs(cents) <= dz) ? 0 : cents;
    const clamped = Math.max(-50, Math.min(50, effectiveCents));
    // Curva não-linear suave: sensível perto de 0 c e legível em ±50 c (máx ~2.6 ciclos/s)
    const sign = clamped >= 0 ? 1 : -1;
    const mag = Math.abs(clamped);
    const maxSpeed = reducedMotion ? 0.9 : 2.6;
    const targetSpeed = sign * Math.min(maxSpeed, (mag / 14) * (reducedMotion ? 0.5 : 1.0));

    const alpha = 1 - Math.exp(-dt / 0.06);
    this.speed += (targetSpeed - this.speed) * alpha;
    if (Math.abs(this.speed) < 0.008 && targetSpeed === 0) this.speed = 0;

    this.phase = ((this.phase + this.speed * dt) % 1 + 1) % 1;
    return this.phase;
  }

  reset() {
    this.phase = 0;
    this.speed = 0;
  }
}

// ---------- 3. Histórico visual de cents em tempo real (buffer circular zero-alloc) ----------
export class CentsHistory {
  constructor(capacity = 140, windowMs = 4500) {
    this.capacity = Math.max(16, capacity);
    this.windowMs = Math.max(1000, windowMs);
    this.times = new Float64Array(this.capacity);
    this.values = new Float32Array(this.capacity);
    this.states = new Uint8Array(this.capacity); // 0=vazio/gap, 1=bad, 2=warn, 3=ok
    this.head = 0;
    this.count = 0;
  }

  push(nowMs, centsVal, stateCode = 1) {
    if (!Number.isFinite(nowMs)) return;
    if (this.count > 0) {
      const prevIdx = (this.head - 1 + this.capacity) % this.capacity;
      const prevT = this.times[prevIdx];
      if (nowMs < prevT - 1000 || nowMs - prevT > 3600000) {
        this.clear();
      }
    }
    this.times[this.head] = nowMs;
    this.values[this.head] = Number.isFinite(centsVal) ? Math.max(-50, Math.min(50, centsVal)) : NaN;
    this.states[this.head] = Number.isFinite(centsVal) ? stateCode : 0;
    this.head = (this.head + 1) % this.capacity;
    if (this.count < this.capacity) this.count++;
  }

  pushGap(nowMs) {
    // Só insere um gap se o último ponto não for já gap
    if (this.count === 0) return;
    const prevIdx = (this.head - 1 + this.capacity) % this.capacity;
    if (this.states[prevIdx] === 0) return;
    this.push(nowMs, NaN, 0);
  }

  clear() {
    this.head = 0;
    this.count = 0;
  }

  // Retorna true se há ao menos um ponto válido dentro da janela [nowMs - windowMs, nowMs] (P1-8 rev3.5)
  hasVisible(nowMs) {
    if (this.count === 0) return false;
    const minT = nowMs - this.windowMs;
    const start = (this.head - this.count + this.capacity) % this.capacity;
    for (let i = this.count - 1; i >= 0; i--) {
      const idx = (start + i) % this.capacity;
      if (this.times[idx] < minT) return false;
      if (this.states[idx] !== 0 && Number.isFinite(this.values[idx])) return true;
    }
    return false;
  }

  // Itera os pontos visíveis dentro de [nowMs - windowMs, nowMs] em ordem cronológica (sem alocar arrays)
  forEachVisible(nowMs, fn) {
    if (this.count === 0) return;
    const minT = nowMs - this.windowMs;
    const maxT = nowMs + 1000;
    const start = (this.head - this.count + this.capacity) % this.capacity;
    for (let i = 0; i < this.count; i++) {
      const idx = (start + i) % this.capacity;
      const t = this.times[idx];
      if (t < minT || t > maxT) continue;
      const normX = Math.max(0, Math.min(1, (t - minT) / this.windowMs));
      fn(normX, this.values[idx], this.states[idx], t);
    }
  }
}

// ---------- 4. Afinação Guiada corda a corda (com suporte a pares oitavados da Viola Caipira) ----------
function isPairStringLabel(label) {
  return typeof label === 'string' && /\bpar\b/i.test(label);
}

export function buildGuidedSteps(strings = []) {
  const steps = [];
  for (let i = 0; i < strings.length; i++) {
    const s = strings[i];
    if (!s) continue;
    const isPair = isPairStringLabel(s.label);
    const hasOctave = Number.isFinite(s.octaveF);
    if (hasOctave) {
      const octNum = s.octaveOct ?? (s.oct + 1);
      steps.push({
        key: `${i}:base`,
        stringIndex: i,
        isOctave: false,
        octavePref: 'base',
        noteName: s.name,
        noteOct: s.oct,
        freq: s.f,
        label: s.label,
        prompt: `Toque o ${s.label} — bordão (${s.name}${s.oct})`,
        shortLabel: `${s.label} bordão`,
      });
      steps.push({
        key: `${i}:oct`,
        stringIndex: i,
        isOctave: true,
        octavePref: 'octave',
        noteName: s.name,
        noteOct: octNum,
        freq: s.octaveF,
        label: s.label,
        prompt: `Toque o ${s.label} — corda fina (${s.name}${octNum})`,
        shortLabel: `${s.label} fina`,
      });
    } else {
      steps.push({
        key: `${i}:base`,
        stringIndex: i,
        isOctave: false,
        octavePref: 'auto',
        noteName: s.name,
        noteOct: s.oct,
        freq: s.f,
        label: s.label,
        prompt: isPair
          ? `Toque o ${s.label} (${s.name}${s.oct})`
          : `Toque a ${s.label} corda (${s.name}${s.oct})`,
        shortLabel: isPair ? s.label : `${s.label} corda`,
      });
    }
  }
  return steps;
}

export class GuidedTuner {
  constructor(strings = [], opts = {}) {
    this.confirmHoldMs = opts.confirmHoldMs ?? 750;
    this.active = false;
    this.completed = false;
    this.hasPendingSkipped = false;
    this.steps = buildGuidedSteps(strings);
    this.index = 0;
    this.doneKeys = new Set();
    this.inTuneSinceMs = null;
    this.holdProgress = 0;
  }

  setStrings(strings = []) {
    this.steps = buildGuidedSteps(strings);
    this.index = 0;
    this.completed = false;
    this.hasPendingSkipped = false;
    this.doneKeys.clear();
    this.inTuneSinceMs = null;
    this.holdProgress = 0;
  }

  start() {
    this.active = true;
    this.completed = false;
    this.hasPendingSkipped = false;
    this.index = 0;
    this.doneKeys.clear();
    this.inTuneSinceMs = null;
    this.holdProgress = 0;
    return this.getCurrentStep();
  }

  stop() {
    this.active = false;
    this.completed = false;
    this.hasPendingSkipped = false;
    this.inTuneSinceMs = null;
    this.holdProgress = 0;
  }

  getCurrentStep() {
    if (!this.active || this.completed || this.hasPendingSkipped || this.steps.length === 0) return null;
    return this.steps[this.index] ?? null;
  }

  _findFirstPendingIndex(fromIdx = 0) {
    for (let i = fromIdx; i < this.steps.length; i++) {
      if (!this.doneKeys.has(this.steps[i].key)) return i;
    }
    for (let i = 0; i < fromIdx && i < this.steps.length; i++) {
      if (!this.doneKeys.has(this.steps[i].key)) return i;
    }
    return -1;
  }

  goToFirstPending() {
    if (!this.active || this.steps.length === 0) return null;
    const p = this._findFirstPendingIndex(0);
    this.inTuneSinceMs = null;
    this.holdProgress = 0;
    if (p >= 0) {
      this.index = p;
      this.hasPendingSkipped = false;
      this.completed = false;
      return this.getCurrentStep();
    }
    this.hasPendingSkipped = false;
    this.completed = true;
    return null;
  }

  next() {
    if (!this.active || this.steps.length === 0) return null;
    this.inTuneSinceMs = null;
    this.holdProgress = 0;
    if (this.hasPendingSkipped) {
      return this.goToFirstPending();
    }
    if (this.index + 1 < this.steps.length) {
      this.index++;
      this.completed = false;
      this.hasPendingSkipped = false;
      return this.getCurrentStep();
    }
    // P1-5 (rev3.5) CORRIGIDO: só declara concluído se TODAS as cordas foram realmente afinadas!
    if (this.doneKeys.size >= this.steps.length) {
      this.completed = true;
      this.hasPendingSkipped = false;
      return null;
    }
    this.completed = false;
    this.hasPendingSkipped = true;
    return null;
  }

  prev() {
    if (!this.active || this.steps.length === 0) return null;
    this.inTuneSinceMs = null;
    this.holdProgress = 0;
    if (this.completed || this.hasPendingSkipped) {
      this.completed = false;
      this.hasPendingSkipped = false;
      this.index = this.steps.length - 1;
      return this.getCurrentStep();
    }
    if (this.index > 0) this.index--;
    return this.getCurrentStep();
  }

  // Atualiza estado de confirmação contínua na faixa verde; devolve evento ('none' | 'step_done' | 'all_done')
  update({ nowMs, matchesStep, inTune, holding }) {
    if (!this.active || this.completed || this.hasPendingSkipped || this.steps.length === 0) {
      return { event: 'none', holdProgress: 0, step: null };
    }
    const step = this.getCurrentStep();
    if (!matchesStep || !inTune || holding) {
      this.inTuneSinceMs = null;
      this.holdProgress = 0;
      return { event: 'none', holdProgress: 0, step };
    }

    if (this.inTuneSinceMs === null) {
      this.inTuneSinceMs = nowMs;
    }
    const elapsed = Math.max(0, nowMs - this.inTuneSinceMs);
    this.holdProgress = Math.min(1, elapsed / Math.max(1, this.confirmHoldMs));

    if (elapsed >= this.confirmHoldMs) {
      this.doneKeys.add(step.key);
      this.inTuneSinceMs = null;
      this.holdProgress = 0;
      const finishedStep = step;

      if (this.doneKeys.size >= this.steps.length) {
        this.completed = true;
        this.hasPendingSkipped = false;
        return { event: 'all_done', holdProgress: 1, finishedStep, step: null };
      }

      // Avança para o próximo passo ainda pendente (ou volta para pendentes pulados se chegou no fim)
      const nextPending = this._findFirstPendingIndex(this.index + 1);
      if (nextPending >= 0) {
        this.index = nextPending;
        return { event: 'step_done', holdProgress: 1, finishedStep, step: this.getCurrentStep() };
      }
      this.completed = true;
      return { event: 'all_done', holdProgress: 1, finishedStep, step: null };
    }

    return { event: 'none', holdProgress: this.holdProgress, step };
  }

  getSummary() {
    const total = this.steps.length;
    const doneCount = this.doneKeys.size;
    return {
      active: this.active,
      completed: this.completed,
      hasPendingSkipped: this.hasPendingSkipped,
      pendingCount: Math.max(0, total - doneCount),
      index: this.index,
      total,
      doneCount,
      holdProgress: this.holdProgress,
      step: this.getCurrentStep(),
    };
  }
}

// ---------- 5. Gerenciador de Wake Lock (tela sempre acesa enquanto afina) ----------
export class WakeLockManager {
  constructor(deps = {}) {
    this.nav = deps.navigator ?? (typeof navigator !== 'undefined' ? navigator : null);
    this.doc = deps.document ?? (typeof document !== 'undefined' ? document : null);
    this.onChange = deps.onChange ?? (() => {});
    this.enabled = true;
    this.wantActive = false;
    this.sentinel = null;
    this.requesting = false;
  }

  isSupported() {
    return Boolean(this.nav && this.nav.wakeLock && typeof this.nav.wakeLock.request === 'function');
  }

  isLocked() {
    return Boolean(this.sentinel && !this.sentinel.released);
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    if (!this.enabled) {
      return this.release();
    }
    if (this.wantActive) {
      return this.acquire();
    }
    return Promise.resolve(false);
  }

  async acquire() {
    this.wantActive = true;
    if (!this.enabled || !this.isSupported()) {
      this.onChange(false);
      return false;
    }
    if (this.doc && this.doc.hidden) {
      return false;
    }
    if (this.isLocked() || this.requesting) {
      return this.isLocked();
    }

    this.requesting = true;
    try {
      const sentinel = await this.nav.wakeLock.request('screen');
      if (!this.enabled || !this.wantActive || (this.doc && this.doc.hidden)) {
        try { await sentinel.release(); } catch (_) {}
        this.sentinel = null;
        this.onChange(false);
        return false;
      }
      this.sentinel = sentinel;
      if (sentinel && typeof sentinel.addEventListener === 'function') {
        sentinel.addEventListener('release', () => {
          if (this.sentinel === sentinel) {
            this.sentinel = null;
            this.onChange(false);
          }
        });
      }
      this.onChange(true);
      return true;
    } catch (_) {
      this.sentinel = null;
      this.onChange(false);
      return false;
    } finally {
      this.requesting = false;
    }
  }

  async release({ keepWant = true } = {}) {
    if (!keepWant) this.wantActive = false;
    const s = this.sentinel;
    this.sentinel = null;
    if (s) {
      try { await s.release(); } catch (_) {}
    }
    this.onChange(false);
    return true;
  }

  // P2-9 (rev3.5): tentativa oportunista em gesto do usuário se a 1ª chamada pós-getUserMedia expirou no iOS Safari
  tryReacquireOnGesture() {
    if (!this.wantActive || !this.enabled || this.isLocked() || this.requesting) {
      return Promise.resolve(this.isLocked());
    }
    if (this.doc && this.doc.hidden) return Promise.resolve(false);
    return this.acquire();
  }

  handleVisibilityChange() {
    if (!this.doc) return Promise.resolve(false);
    if (this.doc.hidden) {
      return this.release({ keepWant: true });
    }
    if (this.wantActive && this.enabled) {
      return this.acquire();
    }
    return Promise.resolve(false);
  }
}

// ---------- 6. Leitura estável do toque (como o afinador do Cifra Club) ----------
// Nylon e aço afinam nas mesmas notas. O nylon muda de tom enquanto a corda soa;
// o aço segura a nota, então um desvio verdadeiro pode aparecer mais cedo.
// A sol de nylon (3ª corda) costuma mentir no ataque e assentar em seguida:
// nesse começo, uma leitura mais perto do tom certo substitui a primeira.
export const GUITAR_READ = {
  nylon: { inTuneMs: 1000, moveMs: 280 },
  steel: { inTuneMs: 450, moveMs: 150 },
};

export class StableReading {
  constructor() {
    this._out = { cents: 0, inTune: false, liveCents: 0 };
    this.reset();
  }

  reset() {
    this.cents = null;
    this.peakRms = 0;
    this.prevRms = 0;
    this.noteKey = '';
    this.lockedAt = 0;
    this.lastNow = 0;
    this.inTuneSince = null;
    this.confirmedInTune = false;
  }

  update({
    cents,
    rms,
    isRamp = false,
    now = 0,
    tol = 4,
    noteKey = '',
    holding = false,
    profile = 'nylon',
    settleMs = 0,
  } = {}) {
    const t = Number.isFinite(tol) ? tol : 4;
    const raw = Number.isFinite(cents) ? cents : 0;
    const level = Number.isFinite(rms) && rms > 0 ? rms : 0;
    const out = this._out;

    if (noteKey !== this.noteKey || this.cents === null) {
      this.noteKey = noteKey;
      this.cents = raw;
      this.peakRms = level;
      this.prevRms = level;
      this.lockedAt = now;
      this.lastNow = now;
      this.inTuneSince = Math.abs(raw) <= t ? now : null;
      this.confirmedInTune = false;
      out.cents = Math.round(this.cents);
      out.liveCents = raw;
      out.inTune = false;
      return out;
    }

    const dt = Math.max(8, Math.min(120, now - this.lastNow || 16));
    this.lastNow = now;
    const prev = this.prevRms;
    this.prevRms = level;
    const hadFallen = this.peakRms > 0 && prev < this.peakRms * 0.55;
    if (level > this.peakRms) this.peakRms = level;
    const newPluck = hadFallen && prev > 0.0008 && level > prev * 2.1;

    if (!holding) {
      const delta = raw - this.cents;
      const absDelta = Math.abs(delta);
      // Leitura viva: nunca congela enquanto há sinal. Giro e salto grande
      // usam constante curta; corda assentada usa constante maior, sem lag
      // perceptível. Nylon só ganha um pouco mais de calma no ataque.
      let tau = profile === 'steel' ? 55 : 75;
      if (isRamp || absDelta >= 18) tau = 28;
      else if (absDelta >= 7) tau = 42;
      else if (absDelta <= 1.5) tau = profile === 'steel' ? 90 : 120;
      if (settleMs > 0 && now - this.lockedAt < settleMs && absDelta < 12) tau = Math.max(tau, 95);
      if (newPluck) {
        this.cents = raw;
        this.peakRms = level;
        this.lockedAt = now;
      } else {
        const alpha = 1 - Math.exp(-dt / tau);
        this.cents += delta * alpha;
        // Não deixa a suavização esconder movimento real da tarraxa.
        if (absDelta >= 25 && Math.abs(raw - this.cents) > 12) {
          this.cents = raw - Math.sign(delta) * 12;
        }
      }
    }

    // Verde é confirmação, não congelamento da agulha: precisa ficar na
    // tolerância por um instante curto e sai assim que a leitura viva sai.
    if (!holding && Math.abs(this.cents) <= t && Math.abs(raw) <= t + 2) {
      if (this.inTuneSince === null) this.inTuneSince = now;
      const confirmMs = profile === 'steel' ? 140 : 220;
      this.confirmedInTune = now - this.inTuneSince >= confirmMs;
    } else {
      this.inTuneSince = null;
      this.confirmedInTune = false;
    }

    out.cents = Math.round(this.cents);
    out.liveCents = raw;
    out.inTune = this.confirmedInTune;
    return out;
  }
}

// ---------- 7. Vibração háptica segura ----------
export function triggerHaptic(nav, pattern = 25, enabled = true) {
  if (!enabled || !nav || typeof nav.vibrate !== 'function') return false;
  try {
    return Boolean(nav.vibrate(pattern));
  } catch (_) {
    return false;
  }
}
