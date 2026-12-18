// app/pitch.js — Núcleo puro de detecção de afinação (sem DOM).
// v4.0 — Robustez e desempenho:
// - Correções revisão v3.5: P0-1 (proteção do passo 8B/SPEC contra +1 oitava em E2), P0-2 (giro de tarraxa em 60/100/120 Hz + bloqueio 150/180 Hz),
//   P0-3 (Prima->Bordão via lowFreqHint + Viola Caipira corda fina com bordão simultâneo), P1-6 (cauda de decaimento sem congelar glitch + clipping G3),
//   P2-10 (tampo ressonante τ=62 ms, fala rápida e chiado grave), P2-11 (zero-alocação no laço interno + modo reuseResult);
// - Calibração de ambiente (AmbientCalibrator — 2 s de silêncio com perfil espectral estacionário).

import {
  buildInstrumentStrings,
  freqToChromaticNote,
  getFrequencyRange,
  splitNoteName,
} from './instruments.js';

const INTER_MULTS = [1.5, 2.5, 4.5];
const SUB_MULTS_23 = [2, 3];
const PHANTOM_MULTS = [1.5, 2, 2.5, 3, 4];

export function buildStrings(a4 = 440, instrumentId = 'guitar', tuningId = 'standard') {
  return buildInstrumentStrings(instrumentId, tuningId, a4);
}

export const STRINGS = buildStrings(440);

export const RECOMMENDED_BUFFER_SIZE = 8192;
export const IN_TUNE_CENTS = 5;
export const CLOSE_CENTS = 15;

export function cents(f, ref) {
  return 1200 * Math.log2(f / ref);
}

export function nearestString(f, strings = STRINGS) {
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < strings.length; i++) {
    const d = Math.abs(cents(f, strings[i].f));
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return best;
}

// Resolve alvo de corda considerando pares oitavados (ex.: Viola Caipira 5º, 4º e 3º pares).
// - Quando travado em um par oitavado, aceita bordão (s.f) ou requinta (s.octaveF) conforme octavePref ('auto' | 'base' | 'octave').
// - No modo 'auto' travado, usa o ponto médio geométrico (octDist < baseDist, 600 cents), suportando requintas frouxas (P0-3 rev3.0).
// - Em Automático, prefere o par uníssono em colisões (ex.: A3/D4), mas casa requintas únicas (F#4/G#4/G4) no par certo.
export function matchStringTargetInto(f, strings = STRINGS, lockedIndex = null, octavePref = 'auto', out = null) {
  const dst = out ?? {
    index: 0,
    targetFreq: 0,
    isOctave: false,
    noteName: '',
    noteOct: 0,
    midi: 0,
    distCents: 0,
  };
  if (lockedIndex !== null && lockedIndex !== undefined && strings[lockedIndex]) {
    const s = strings[lockedIndex];
    const baseDist = Math.abs(cents(f, s.f));
    if (Number.isFinite(s.octaveF)) {
      const octDist = Math.abs(cents(f, s.octaveF));
      const chooseOct =
        octavePref === 'octave' ||
        (octavePref !== 'base' && octDist < baseDist);
      if (chooseOct) {
        dst.index = lockedIndex;
        dst.targetFreq = s.octaveF;
        dst.isOctave = true;
        dst.noteName = s.name;
        dst.noteOct = s.octaveOct ?? (s.oct + 1);
        dst.midi = s.octaveMidi ?? (s.midi + 12);
        dst.distCents = octDist;
        return dst;
      }
    }
    dst.index = lockedIndex;
    dst.targetFreq = s.f;
    dst.isOctave = false;
    dst.noteName = s.name;
    dst.noteOct = s.oct;
    dst.midi = s.midi;
    dst.distCents = baseDist;
    return dst;
  }

  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < strings.length; i++) {
    const d = Math.abs(cents(f, strings[i].f));
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }

  let bestOctIdx = -1;
  let bestOctDist = Infinity;
  for (let i = 0; i < strings.length; i++) {
    if (!Number.isFinite(strings[i].octaveF)) continue;
    const d = Math.abs(cents(f, strings[i].octaveF));
    if (d < bestOctDist) {
      bestOctDist = d;
      bestOctIdx = i;
    }
  }

  // Só ativa a requinta oitavada no modo automático se não colidir com uma corda base (margem de 45 cents)
  if (bestOctIdx >= 0 && bestOctDist < bestDist - 45 && bestOctDist <= 220) {
    const s = strings[bestOctIdx];
    dst.index = bestOctIdx;
    dst.targetFreq = s.octaveF;
    dst.isOctave = true;
    dst.noteName = s.name;
    dst.noteOct = s.octaveOct ?? (s.oct + 1);
    dst.midi = s.octaveMidi ?? (s.midi + 12);
    dst.distCents = bestOctDist;
    return dst;
  }

  const s = strings[bestIdx];
  dst.index = bestIdx;
  dst.targetFreq = s.f;
  dst.isOctave = false;
  dst.noteName = s.name;
  dst.noteOct = s.oct;
  dst.midi = s.midi;
  dst.distCents = bestDist;
  return dst;
}

export function matchStringTarget(f, strings = STRINGS, lockedIndex = null, octavePref = 'auto') {
  return matchStringTargetInto(f, strings, lockedIndex, octavePref, null);
}

export function freqToNote(f, a4 = 440, opts = {}) {
  return freqToChromaticNote(f, a4, opts);
}

export function rmsToDb(rms) {
  if (rms <= 1e-6) return -120;
  return 20 * Math.log10(rms);
}

// Converte RMS para escala perceptual 0..1 (-70 dBFS .. -6 dBFS) para o medidor visual.
export function rmsToLevelNorm(rms, minDb = -70, maxDb = -6) {
  if (rms <= 1e-6) return 0;
  const db = rmsToDb(rms);
  const t = (db - minDb) / (maxDb - minDb);
  return Math.max(0, Math.min(1, t));
}

// Quicksort iterativo / insertion sort in-place em TypedArray[0..len-1] sem alocar subarray() (v4.0 zero-alloc)
const qsStack = new Int32Array(64);
function sortPrefixInPlace(arr, len) {
  if (len <= 1) return;
  if (len <= 32) {
    for (let i = 1; i < len; i++) {
      const v = arr[i];
      let j = i - 1;
      while (j >= 0 && arr[j] > v) {
        arr[j + 1] = arr[j];
        j--;
      }
      arr[j + 1] = v;
    }
    return;
  }
  let top = 0;
  qsStack[top++] = 0;
  qsStack[top++] = len - 1;
  while (top > 0) {
    let hi = qsStack[--top];
    let lo = qsStack[--top];
    while (hi - lo > 16) {
      const mid = (lo + hi) >> 1;
      // Mediana de 3 para evitar pior caso
      if (arr[mid] < arr[lo]) { const t = arr[mid]; arr[mid] = arr[lo]; arr[lo] = t; }
      if (arr[hi] < arr[lo]) { const t = arr[hi]; arr[hi] = arr[lo]; arr[lo] = t; }
      if (arr[mid] < arr[hi]) { const t = arr[mid]; arr[mid] = arr[hi]; arr[hi] = t; }
      const pivot = arr[hi];
      let i = lo - 1;
      for (let j = lo; j < hi; j++) {
        if (arr[j] <= pivot) {
          i++;
          const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
        }
      }
      const p = i + 1;
      const t = arr[p]; arr[p] = arr[hi]; arr[hi] = t;
      if (p - lo < hi - p) {
        if (p + 1 < hi) { qsStack[top++] = p + 1; qsStack[top++] = hi; }
        hi = p - 1;
      } else {
        if (lo < p - 1) { qsStack[top++] = lo; qsStack[top++] = p - 1; }
        lo = p + 1;
      }
    }
    for (let i = lo + 1; i <= hi; i++) {
      const v = arr[i];
      let j = i - 1;
      while (j >= lo && arr[j] > v) {
        arr[j + 1] = arr[j];
        j--;
      }
      arr[j + 1] = v;
    }
  }
}

function isTrueLocalPeakAt(nsdf, t, minTau, maxTau, calcMaxTau) {
  return (
    t >= minTau &&
    t <= maxTau &&
    t + 1 <= calcMaxTau &&
    nsdf[t] >= nsdf[t - 1] &&
    nsdf[t] > nsdf[t + 1]
  );
}

// Helper zero-alloc de regressão inarmônica (fora de refineFreqInharmonic para evitar closure por quadro!)
function fitInharmonicSubset(pts, ptCount, skipIdx, hasStrongH1, outSol) {
  outSol.valid = false;
  let sw = 0, sx = 0, sy = 0, sxx = 0, sxy = 0, cnt = 0;
  for (let i = 0; i < ptCount; i++) {
    if (i === skipIdx) continue;
    const p = pts[i];
    sw += p.w;
    sx += p.w * p.x;
    sy += p.w * p.y;
    sxx += p.w * p.x * p.x;
    sxy += p.w * p.x * p.y;
    cnt++;
  }
  const det = sw * sxx - sx * sx;
  if (det <= 1e-12) return false;
  let intercept = (sxx * sy - sx * sxy) / det;
  let slope = (sw * sxy - sx * sy) / det;
  let B = intercept > 0 ? slope / intercept : -1;

  if (B < 0) {
    B = 0;
    intercept = sy / sw;
    slope = 0;
  }
  if (intercept <= 0 || B > 0.0018) return false;

  const f0 = Math.sqrt(intercept);
  if (hasStrongH1) {
    const h1Diff = cents(pts[0].fEst, f0);
    if (h1Diff < -2.2 || h1Diff > 2.8) return false;
  }
  let maxRes = 0;
  let sumResSq = 0;
  for (let i = 0; i < ptCount; i++) {
    if (i === skipIdx) continue;
    const p = pts[i];
    const pred = f0 * Math.sqrt(1 + B * p.x);
    const res = Math.abs(cents(p.fEst, pred));
    if (res > maxRes) maxRes = res;
    sumResSq += res * res;
  }
  const rmsRes = cnt > 0 ? Math.sqrt(sumResSq / cnt) : Infinity;
  outSol.f0 = f0;
  outSol.B = B;
  outSol.maxRes = maxRes;
  outSol.rmsRes = rmsRes;
  outSol.valid = true;
  return true;
}

// Mediana sem alocação extra para arrays pequenos
const smallSortBuf = new Float64Array(64);
export function median(values, length = values.length) {
  const n = length;
  if (!n) return 0;
  const buf = n <= smallSortBuf.length ? smallSortBuf : new Float64Array(n);
  for (let i = 0; i < n; i++) buf[i] = values[i];
  sortPrefixInPlace(buf, n);
  const mid = n >> 1;
  if (n % 2 === 1) return buf[mid];
  return 0.5 * (buf[mid - 1] + buf[mid]);
}

// Insertion sort in-place em buffers pré-alocados (sem slice().sort() no laço)
const wmFreqs = new Float64Array(16);
const wmWeights = new Float64Array(16);
function weightedMedian(items, count = items.length) {
  const n = count;
  if (!n) return 0;
  if (n === 1) return items[0].freq;
  const lim = Math.min(n, 16);
  let totalW = 0;
  for (let i = 0; i < lim; i++) {
    const f = items[i].freq;
    const w = items[i].weight;
    totalW += w;
    let j = i - 1;
    while (j >= 0 && wmFreqs[j] > f) {
      wmFreqs[j + 1] = wmFreqs[j];
      wmWeights[j + 1] = wmWeights[j];
      j--;
    }
    wmFreqs[j + 1] = f;
    wmWeights[j + 1] = w;
  }
  const half = totalW * 0.5;
  let acc = 0;
  for (let i = 0; i < lim; i++) {
    acc += wmWeights[i];
    if (acc >= half) return wmFreqs[i];
  }
  return wmFreqs[lim - 1];
}

// ---------- FFT Radix-2 iterativa + pool de scratch buffers (zero-alloc de TypedArrays no laço) ----------
const fftPlanCache = new Map();
const scratchCache = new Map();
const hannCache = new Map();

function nextPow2(n) {
  let p = 1;
  while (p < n) p <<= 1;
  return p;
}

function getFftPlan(size) {
  let plan = fftPlanCache.get(size);
  if (plan) return plan;

  const bits = Math.round(Math.log2(size));
  const bitrev = new Uint32Array(size);
  for (let i = 0; i < size; i++) {
    let rev = 0;
    let x = i;
    for (let b = 0; b < bits; b++) {
      rev = (rev << 1) | (x & 1);
      x >>= 1;
    }
    bitrev[i] = rev;
  }

  const half = size >> 1;
  const cos = new Float64Array(half);
  const sin = new Float64Array(half);
  for (let i = 0; i < half; i++) {
    const angle = (-2 * Math.PI * i) / size;
    cos[i] = Math.cos(angle);
    sin[i] = Math.sin(angle);
  }

  plan = { size, bitrev, cos, sin };
  fftPlanCache.set(size, plan);
  return plan;
}

function getHannWindow(n) {
  let w = hannCache.get(n);
  if (w) return w;
  w = new Float64Array(n);
  const denom = Math.max(1, n - 1);
  for (let i = 0; i < n; i++) {
    w[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / denom));
  }
  hannCache.set(n, w);
  return w;
}

function makeSubharmonicStruct() {
  return {
    nonMultRatio: 0,
    nonMultEnergy: 0,
    multEnergy: 0,
    strongNonMultCount: 0,
    strongOddAbove1: 0,
    maxNonMultSnr: 0,
    f0Snr: 0,
    f0Rel: 0,
    h2Snr: 0,
    h2Rel: 0,
    h3Snr: 0,
    h3Rel: 0,
    h4Snr: 0,
    h4Rel: 0,
    h5Snr: 0,
    h5Rel: 0,
    h6Snr: 0,
    h6Rel: 0,
    h8Rel: 0,
    interStrongCount: 0,
    maxInterRel: 0,
    bodyResonanceLike: false,
    risingOctaveOverDecay: false,
    octaveStringDominant: false,
    rLow: 1,
    rHi: 1,
  };
}

function getScratch(nRaw) {
  const fftSize = nextPow2(nRaw);
  let sc = scratchCache.get(fftSize);
  if (!sc) {
    const half = fftSize >> 1;
    const hiFftSize = fftSize * 2;
    const hiHalf = hiFftSize >> 1;
    const inharmPts = [];
    for (let i = 0; i < 8; i++) {
      inharmPts.push({ h: 0, x: 0, y: 0, fEst: 0, snr: 0, rel: 0, w: 0 });
    }
    const detEstimators = { mpmFreq: 0, yinFreq: null, specFreq: null, method: '' };
    const detResult = {
      freq: 0,
      clarity: 0,
      confidence: 0,
      rms: 0,
      db: -120,
      gainApplied: 1,
      clipped: false,
      yin: 1,
      tonality: 0,
      harmStrongCount: 0,
      windowSize: nRaw,
      envelopeFlat: false,
      strictEnvelopeFlat: false,
      estimators: detEstimators,
    };
    sc = {
      fftSize,
      hiFftSize,
      clean: new Float64Array(fftSize),
      x: new Float64Array(fftSize),
      reA: new Float64Array(fftSize),
      imA: new Float64Array(fftSize),
      reB: new Float64Array(fftSize),
      imB: new Float64Array(fftSize),
      prefix: new Float64Array(fftSize + 1),
      nsdf: new Float64Array(half + 4),
      cmndf: new Float64Array(half + 4),
      specRe: new Float64Array(fftSize),
      specIm: new Float64Array(fftSize),
      specMag: new Float64Array(half + 1),
      bandBuf: new Float64Array(half + 1),
      // Buffers pré-alocados para FFT zero-padded 2x em graves (< 105 Hz) e janelas curtas
      specReHi: new Float64Array(hiFftSize),
      specImHi: new Float64Array(hiFftSize),
      specMagHi: new Float64Array(hiHalf + 1),
      bandBufHi: new Float64Array(hiHalf + 1),
      peakTaus: new Int32Array(512),
      peakVals: new Float64Array(512),
      fluxBands: new Float64Array(16),
      // Structs pré-alocadas (zero alocação de objetos no laço de áudio — v4.0)
      specOut: { mag: null, df: 0, half: 0, noiseFloor: 0, maxBandMag: 0, zeroPadded: false },
      specOutHi: { mag: null, df: 0, half: 0, noiseFloor: 0, maxBandMag: 0, zeroPadded: true },
      nsdfCmndfOut: { nsdf: null, cmndf: null },
      pkA: { mag: 0, freq: 0, bin: -1, matched: false },
      pkB: { mag: 0, freq: 0, bin: -1, matched: false },
      pkC: { mag: 0, freq: 0, bin: -1, matched: false },
      pkD: { mag: 0, freq: 0, bin: -1, matched: false },
      pkH1: { mag: 0, freq: 0, bin: -1, matched: false },
      pkDom: { mag: 0, freq: 0, bin: -1, matched: false },
      heA: { energy: 0, strongCount: 0, f0Snr: 0, f0Rel: 0 },
      heB: { energy: 0, strongCount: 0, f0Snr: 0, f0Rel: 0 },
      ev2Out: makeSubharmonicStruct(),
      evOtherOut: makeSubharmonicStruct(),
      localPkA: { tau: -1, val: -Infinity },
      localPkB: { tau: -1, val: -Infinity },
      paraOut: { tau: 0, val: 0 },
      yinOut: { tau: 0, refinedTau: 0, val: 0, freq: 0 },
      inharmPts,
      inharmSol: { f0: 0, B: 0, maxRes: 0, rmsRes: 0, valid: false },
      inharmBestSol: { f0: 0, B: 0, maxRes: 0, rmsRes: 0, valid: false },
      detEstimators,
      detResult,
    };
    scratchCache.set(fftSize, sc);
  }
  return sc;
}

function fftInPlace(re, im, size, inverse = false) {
  const { bitrev, cos, sin } = getFftPlan(size);

  for (let i = 0; i < size; i++) {
    const j = bitrev[i];
    if (j > i) {
      let tmp = re[i]; re[i] = re[j]; re[j] = tmp;
      tmp = im[i]; im[i] = im[j]; im[j] = tmp;
    }
  }

  const sign = inverse ? -1 : 1;
  for (let len = 2; len <= size; len <<= 1) {
    const half = len >> 1;
    const step = size / len;
    for (let i = 0; i < size; i += len) {
      for (let j = 0, tw = 0; j < half; j++, tw += step) {
        const wr = cos[tw];
        const wi = sign * sin[tw];
        const k = i + j + half;
        const tr = wr * re[k] - wi * im[k];
        const ti = wr * im[k] + wi * re[k];
        const m = i + j;
        re[k] = re[m] - tr;
        im[k] = im[m] - ti;
        re[m] += tr;
        im[m] += ti;
      }
    }
  }

  if (inverse) {
    const invN = 1 / size;
    for (let i = 0; i < size; i++) {
      re[i] *= invN;
      im[i] *= invN;
    }
  }
}

// ---------- Detecção de clipping simétrico, assimétrico e soft-clipping (P2-7 + v3.0 sem falso positivo em sinal limpo) ----------
function detectClipping(buf, n, mean, rms, maxPosRaw, minNegRaw, hardClipCount) {
  if (hardClipCount >= Math.max(4, n * 0.003)) return true;
  if (rms < 0.06) return false;

  const posAmp = maxPosRaw - mean;
  const negAmp = mean - minNegRaw;
  const peakAmp = Math.max(posAmp, negAmp);

  // Soft-clipping forte (ex.: tanh(5x) * 0.92): pico alto (>= 0.72) com fator de crista muito comprimido
  if (peakAmp >= 0.72 && rms >= 0.32 && peakAmp / rms < 2.15) {
    return true;
  }

  // Platôs planos de clipping simétrico ou assimétrico abaixo de 0.97 (ex.: +-0.25 ou +0.35/-0.95):
  // Exige amostras consecutivas coladas no extremo (0.25% do pico) E praticamente planas (|dv| < 0.15% do pico),
  // evitando falsos positivos em cristas arredondadas de senoides/cordas limpas em 70–200 Hz!
  const posThr = maxPosRaw >= 0.15 ? maxPosRaw - Math.max(0.0004, posAmp * 0.0025) : Infinity;
  const negThr = minNegRaw <= -0.15 ? minNegRaw + Math.max(0.0004, negAmp * 0.0025) : -Infinity;
  const posFlatStep = Math.max(0.00025, posAmp * 0.0015);
  const negFlatStep = Math.max(0.00025, negAmp * 0.0015);

  let posRun = 0;
  let negRun = 0;
  let plateauSamples = 0;
  let prev = buf[0];

  for (let i = 0; i < n; i++) {
    const v = buf[i];
    const dv = Math.abs(v - prev);
    if (v >= posThr && (posRun === 0 || dv <= posFlatStep)) {
      posRun++;
    } else {
      if (posRun >= 4) plateauSamples += posRun;
      posRun = v >= posThr ? 1 : 0;
    }
    if (v <= negThr && (negRun === 0 || dv <= negFlatStep)) {
      negRun++;
    } else {
      if (negRun >= 4) plateauSamples += negRun;
      negRun = v <= negThr ? 1 : 0;
    }
    prev = v;
  }
  if (posRun >= 4) plateauSamples += posRun;
  if (negRun >= 4) plateauSamples += negRun;

  return plateauSamples >= Math.max(16, n * 0.004);
}

// ---------- Goertzel (energia localizada em sub-trecho, O(L), zero-alloc) ----------
function goertzelMag(x, start, len, freq, sr) {
  if (len < 16 || freq <= 0 || freq >= sr * 0.48) return 0;
  const w = (2 * Math.PI * freq) / sr;
  const coeff = 2 * Math.cos(w);
  let s0 = 0, s1 = 0, s2 = 0;
  const invDen = 1 / Math.max(1, len - 1);
  for (let i = 0; i < len; i++) {
    const win = 0.5 * (1 - Math.cos(2 * Math.PI * i * invDen));
    s0 = x[start + i] * win + coeff * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  const power = s1 * s1 + s2 * s2 - coeff * s1 * s2;
  return power > 0 ? Math.sqrt(power) / len : 0;
}

// ---------- Espectro com janela de Hann (suporta zeroPad2x pré-alocado para graves < 75 Hz) ----------
function computeSpectrum(x, n, sr, sc, minF = 65, maxF = 1000, zeroPad2x = false) {
  const fftSize = zeroPad2x ? sc.hiFftSize : nextPow2(n);
  const re = zeroPad2x ? sc.specReHi : sc.specRe;
  const im = zeroPad2x ? sc.specImHi : sc.specIm;
  const hann = getHannWindow(n);

  for (let i = 0; i < n; i++) {
    re[i] = x[i] * hann[i];
    im[i] = 0;
  }
  for (let i = n; i < fftSize; i++) {
    re[i] = 0;
    im[i] = 0;
  }

  fftInPlace(re, im, fftSize, false);

  const half = fftSize >> 1;
  const mag = zeroPad2x ? sc.specMagHi : sc.specMag;
  const norm = 2 / n;
  for (let i = 0; i <= half; i++) {
    mag[i] = Math.hypot(re[i], im[i]) * norm;
  }

  const df = sr / fftSize;

  const bMin = Math.max(2, Math.ceil((Math.min(minF, 65) + 2) / df));
  const bMax = Math.min(half - 1, Math.ceil(Math.min(2800, Math.max(1400, maxF * 3)) / df));
  const band = zeroPad2x ? sc.bandBufHi : sc.bandBuf;
  let bandLen = 0;
  let maxBandMag = 0;
  for (let b = bMin; b <= bMax; b++) {
    const v = mag[b];
    band[bandLen++] = v;
    if (v > maxBandMag) maxBandMag = v;
  }
  let noiseFloor = 0;
  if (bandLen > 0) {
    sortPrefixInPlace(band, bandLen);
    const mid = bandLen >> 1;
    noiseFloor = bandLen % 2 === 1 ? band[mid] : 0.5 * (band[mid - 1] + band[mid]);
  }

  const out = zeroPad2x ? sc.specOutHi : sc.specOut;
  out.mag = mag;
  out.df = df;
  out.half = half;
  out.noiseFloor = noiseFloor;
  out.maxBandMag = maxBandMag;
  out.zeroPadded = zeroPad2x || fftSize > n;
  return out;
}

// Busca um pico espectral genuíno perto de `freq` e devolve magnitude + frequência interpolada
// (Grandke exata para Hann sem padding; parabólica em log-magnitude quando zero-padded).
function peakInfoNear(spec, freq, maxHalfSpanHz, out = null) {
  const dst = out ?? { mag: 0, freq: 0, bin: -1, matched: false };
  if (freq <= 0 || freq >= spec.half * spec.df) {
    dst.mag = 0; dst.freq = 0; dst.bin = -1; dst.matched = false;
    return dst;
  }
  const spanHz = Math.min(maxHalfSpanHz, Math.max(spec.df * 1.4, freq * 0.028));
  const lo = Math.max(1, Math.floor((freq - spanHz) / spec.df));
  const hi = Math.min(spec.half - 1, Math.ceil((freq + spanHz) / spec.df));
  let bestBin = -1;
  let bestMag = 0;
  for (let b = lo; b <= hi; b++) {
    if (spec.mag[b] > bestMag) {
      bestMag = spec.mag[b];
      bestBin = b;
    }
  }
  if (bestBin < 1 || bestBin >= spec.half) {
    dst.mag = 0; dst.freq = 0; dst.bin = -1; dst.matched = false;
    return dst;
  }

  const isLocalMax =
    spec.mag[bestBin] >= spec.mag[bestBin - 1] &&
    spec.mag[bestBin] >= spec.mag[bestBin + 1];
  if (!isLocalMax) {
    dst.mag = 0; dst.freq = 0; dst.bin = -1; dst.matched = false;
    return dst;
  }

  const m0 = spec.mag[bestBin - 1];
  const m1 = spec.mag[bestBin];
  const m2 = spec.mag[bestBin + 1];
  let delta = 0;
  if (m1 > 1e-12) {
    if (spec.zeroPadded && m0 > 1e-12 && m2 > 1e-12) {
      const l0 = Math.log(m0);
      const l1 = Math.log(m1);
      const l2 = Math.log(m2);
      const denom = l0 - 2 * l1 + l2;
      if (denom < -1e-12) {
        delta = 0.5 * (l0 - l2) / denom;
      }
    } else if (m2 >= m0) {
      delta = (2 * m2 - m1) / (m1 + m2);
    } else {
      delta = -(2 * m0 - m1) / (m1 + m0);
    }
    if (delta < -0.5) delta = -0.5;
    else if (delta > 0.5) delta = 0.5;
  }

  const estFreq = (bestBin + delta) * spec.df;
  const tolHz = Math.max(2.6, freq * 0.03);
  const matched = Math.abs(estFreq - freq) <= tolHz;
  dst.mag = matched ? bestMag : 0;
  dst.freq = estFreq;
  dst.bin = bestBin;
  dst.matched = matched;
  return dst;
}

// Mede a energia harmônica limpa de uma frequência candidata fCand (h = 1..maxH).
function harmonicEnergyOf(spec, fCand, maxH = 5, out = null, pkScratch = null) {
  const dst = out ?? { energy: 0, strongCount: 0, f0Snr: 0, f0Rel: 0 };
  const noise = Math.max(spec.noiseFloor, 1e-9);
  const halfSpan = Math.min(fCand * 0.28, 22);
  let energy = 0;
  let strongCount = 0;
  let f0Snr = 0;
  let f0Rel = 0;
  const lim = Math.min(maxH, Math.floor((spec.half * spec.df * 0.9) / fCand));
  for (let h = 1; h <= lim; h++) {
    const pk = peakInfoNear(spec, fCand * h, halfSpan, pkScratch);
    const snr = pk.mag / noise;
    const clean = Math.max(0, pk.mag - noise * 1.4);
    if (h === 1) {
      f0Snr = snr;
      f0Rel = spec.maxBandMag > 1e-12 ? pk.mag / spec.maxBandMag : 0;
    }
    if (snr >= 4.0 && pk.mag >= spec.maxBandMag * 0.03) {
      strongCount++;
      energy += clean * clean;
    }
  }
  dst.energy = energy;
  dst.strongCount = strongCount;
  dst.f0Snr = f0Snr;
  dst.f0Rel = f0Rel;
  return dst;
}

// Avalia evidência espectral e temporal de que `fLow` é a fundamental real versus `m * fLow`.
function analyzeSubharmonicEvidence(spec, fLow, m, x, n, sr, clipped = false, out = null, pkScratch = null) {
  const dst = out ?? makeSubharmonicStruct();
  const halfSpan = fLow * 0.30;
  const noise = Math.max(spec.noiseFloor, 1e-9);
  const maxMag = Math.max(spec.maxBandMag, 1e-12);

  let nonMultEnergy = 0;
  let multEnergy = 0;
  let strongNonMultCount = 0;
  let strongOddAbove1 = 0;
  let maxNonMultSnr = 0;
  let f0Mag = 0;
  let h2Mag = 0;
  let h3Mag = 0;
  let h4Mag = 0;
  let h5Mag = 0;
  let h6Mag = 0;
  let h8Mag = 0;

  const maxH = Math.min(12, Math.floor((spec.half * spec.df * 0.9) / fLow));
  for (let h = 1; h <= maxH; h++) {
    const fh = fLow * h;
    const pk = peakInfoNear(spec, fh, halfSpan, pkScratch);
    const mag = pk.mag;
    const snr = mag / noise;
    const cleanMag = Math.max(0, mag - noise * 1.35);
    const energy = cleanMag * cleanMag;

    if (h === 1) f0Mag = mag;
    else if (h === 2) h2Mag = mag;
    else if (h === 3) h3Mag = mag;
    else if (h === 4) h4Mag = mag;
    else if (h === 5) h5Mag = mag;
    else if (h === 6) h6Mag = mag;
    else if (h === 8) h8Mag = mag;

    if (h % m === 0) {
      multEnergy += energy;
    } else {
      nonMultEnergy += energy;
      if (snr > maxNonMultSnr) maxNonMultSnr = snr;
      if (snr >= 4.2 && mag >= maxMag * 0.035) {
        strongNonMultCount++;
        if (h >= 3 && h % 2 === 1) strongOddAbove1++;
      }
    }
  }

  // Detecta inter-harmônicos (meios-inteiros e sextas/terças):
  // P0-1 (rev3.5) CORRIGIDO: limiar 6.5 SNR e 7.5% de maxMag evita falso disparo por ruído de sala (SNR 12 dB) em E2!
  const interSpan = fLow * 0.16;
  let interStrongCount = 0;
  let maxInterRel = 0;
  for (let i = 0; i < INTER_MULTS.length; i++) {
    const fi = fLow * INTER_MULTS[i];
    if (fi >= spec.half * spec.df * 0.9) continue;
    const pk = peakInfoNear(spec, fi, interSpan, pkScratch);
    const snr = pk.mag / noise;
    const rel = pk.mag / maxMag;
    if (snr >= 6.5 && rel >= 0.075) {
      interStrongCount++;
      if (rel > maxInterRel) maxInterRel = rel;
    }
  }

  const totalEnergy = nonMultEnergy + multEnergy;
  const nonMultRatio = totalEnergy > 1e-18 ? nonMultEnergy / totalEnergy : 0;
  const f0Snr = f0Mag / noise;
  const f0Rel = f0Mag / maxMag;
  const h2Snr = h2Mag / noise;
  const h2Rel = h2Mag / maxMag;
  const h3Snr = h3Mag / noise;
  const h3Rel = h3Mag / maxMag;
  const h4Snr = h4Mag / noise;
  const h4Rel = h4Mag / maxMag;
  const h5Snr = h5Mag / noise;
  const h5Rel = h5Mag / maxMag;
  const h6Snr = h6Mag / noise;
  const h6Rel = h6Mag / maxMag;
  const h8Rel = h8Mag / maxMag;

  let bodyResonanceLike = false;
  let risingOctaveOverDecay = false;
  let rLow = 1;
  let rHi = 1;
  if (!clipped && m === 2 && fLow >= 60 && fLow <= 280 && h2Snr >= 5.0 && x && n >= 2048) {
    const needBody = fLow >= 72 && fLow <= 135 && f0Snr >= 3.5;
    const needOctaveCheck = nonMultRatio < 0.28 && (h4Rel >= h2Rel * 0.18 || h6Rel >= 0.10);
    if (needBody || needOctaveCheck) {
      const halfN = n >> 1;
      const eLow1 = goertzelMag(x, 0, halfN, fLow, sr);
      const eLow2 = goertzelMag(x, halfN, halfN, fLow, sr);
      const eHi1 = goertzelMag(x, 0, halfN, fLow * 2, sr);
      const eHi2 = goertzelMag(x, halfN, halfN, fLow * 2, sr);
      rLow = eLow1 > 1e-9 ? eLow2 / eLow1 : 1;
      rHi = eHi1 > 1e-9 ? eHi2 / eHi1 : 1;

      if (needBody) {
        if (h3Snr < 4.5 && h5Snr < 4.5 && rLow < rHi * 0.75) {
          bodyResonanceLike = true;
        } else if (rLow < rHi * 0.62 && h2Rel >= f0Rel * 0.9 && (h3Rel < h2Rel * 0.45 || h5Snr < 4.5)) {
          bodyResonanceLike = true;
        }
      }
      if (needOctaveCheck && f0Snr >= 4.5 && rHi > 1.12 && rHi > rLow * 1.24 && rLow < 0.96 && nonMultRatio < 0.26 && h4Rel >= h2Rel * 0.18) {
        risingOctaveOverDecay = true;
      }
    }
  }

  const peakEvenRel = Math.max(h2Rel, h4Rel);
  const octaveStringDominant =
    m === 2 &&
    !clipped &&
    f0Snr >= 4.5 &&
    peakEvenRel >= 0.60 &&
    nonMultRatio < 0.15 &&
    h3Rel < peakEvenRel * 0.28 &&
    f0Rel < peakEvenRel * 0.42 &&
    ((h4Rel >= h2Rel * 0.35 && h6Rel >= 0.14 && h5Rel < Math.max(h4Rel * 0.36, h6Rel * 0.58)) ||
      (h2Rel >= 0.75 && h4Rel >= 0.42 && h6Rel >= 0.18 && h5Rel < h4Rel * 0.34));

  dst.nonMultRatio = nonMultRatio;
  dst.nonMultEnergy = nonMultEnergy;
  dst.multEnergy = multEnergy;
  dst.strongNonMultCount = strongNonMultCount;
  dst.strongOddAbove1 = strongOddAbove1;
  dst.maxNonMultSnr = maxNonMultSnr;
  dst.f0Snr = f0Snr;
  dst.f0Rel = f0Rel;
  dst.h2Snr = h2Snr;
  dst.h2Rel = h2Rel;
  dst.h3Snr = h3Snr;
  dst.h3Rel = h3Rel;
  dst.h4Snr = h4Snr;
  dst.h4Rel = h4Rel;
  dst.h5Snr = h5Snr;
  dst.h5Rel = h5Rel;
  dst.h6Snr = h6Snr;
  dst.h6Rel = h6Rel;
  dst.h8Rel = h8Rel;
  dst.interStrongCount = interStrongCount;
  dst.maxInterRel = maxInterRel;
  dst.bodyResonanceLike = bodyResonanceLike;
  dst.risingOctaveOverDecay = risingOctaveOverDecay;
  dst.octaveStringDominant = octaveStringDominant;
  dst.rLow = rLow;
  dst.rHi = rHi;
  return dst;
}

// P0-3 (rev3.5): Separa a "Corda fina" (requinta oitavada) da Viola Caipira do 2º harmônico do bordão do par
// quando o bordão vibra junto (-6 dB a 0 dB). Usa os harmônicos 2x/3x/4x da requinta no espectro 2x zero-padded,
// excluindo os picos que pertencem exatamente aos harmônicos pares (2k * fBass) do bordão.
function resolveOctavePairFineString(spec, fDetected, pairBaseFreq, pairOctFreq, sc) {
  if (!Number.isFinite(pairBaseFreq) || !Number.isFinite(pairOctFreq) || pairBaseFreq <= 0) return fDetected;
  const noise = Math.max(spec.noiseFloor, 1e-9);
  const maxMag = Math.max(spec.maxBandMag, 1e-12);

  // 1. Confirma se o bordão do par realmente está vibrando (fBass e 3*fBass)
  const pkB1 = peakInfoNear(spec, pairBaseFreq, Math.min(pairBaseFreq * 0.14, 18), sc.pkA);
  const pkB3 = peakInfoNear(spec, pairBaseFreq * 3, Math.min(pairBaseFreq * 0.20, 26), sc.pkB);
  const hasB1 = pkB1.matched && pkB1.mag / noise >= 6.0 && pkB1.mag / maxMag >= 0.04;
  const hasB3 = pkB3.matched && pkB3.mag / noise >= 6.0 && pkB3.mag / maxMag >= 0.04;
  if (!hasB1 && !hasB3) return fDetected;

  let fBass = pairBaseFreq;
  if (hasB1 && hasB3 && Math.abs(cents(pkB3.freq / 3, pkB1.freq)) <= 35) {
    fBass = pkB1.freq;
  } else if (hasB1) {
    fBass = pkB1.freq;
  } else {
    fBass = pkB3.freq / 3;
  }

  // 2. Busca candidatos da requinta em torno de pairOctFreq (±160 cents) nos harmônicos h=2, 3, 4
  // que estão claramente separados dos harmônicos pares do bordão (2*h * fBass)!
  const loF = pairOctFreq * 0.88;
  const hiF = pairOctFreq * 1.14;
  let sumW = 0;
  let sumF = 0;
  let separatedHits = 0;

  for (let h = 2; h <= 4; h++) {
    const fBassHarm = fBass * (2 * h);
    const bLo = Math.max(2, Math.floor((loF * h) / spec.df));
    const bHi = Math.min(spec.half - 2, Math.ceil((hiF * h) / spec.df));
    if (bHi <= bLo) continue;

    let bestF = 0;
    let bestMag = 0;
    const exclHz = Math.max(spec.df * 1.15, fBassHarm * 0.0055);
    for (let b = bLo; b <= bHi; b++) {
      const m1 = spec.mag[b];
      if (m1 < spec.mag[b - 1] || m1 < spec.mag[b + 1]) continue;
      if (m1 / noise < 5.5 || m1 / maxMag < 0.025) continue;
      const m0 = spec.mag[b - 1];
      const m2 = spec.mag[b + 1];
      let delta = 0;
      if (m1 > 1e-12 && m0 > 1e-12 && m2 > 1e-12) {
        const l0 = Math.log(m0), l1 = Math.log(m1), l2 = Math.log(m2);
        const denom = l0 - 2 * l1 + l2;
        if (denom < -1e-12) delta = Math.max(-0.5, Math.min(0.5, 0.5 * (l0 - l2) / denom));
      }
      const fPeak = (b + delta) * spec.df;
      if (Math.abs(fPeak - fBassHarm) <= exclHz) continue;
      if (m1 > bestMag) {
        bestMag = m1;
        bestF = fPeak;
      }
    }

    if (bestF > 0) {
      // Compensa leve inarmonicidade típica de corda fina de aço/nylon (B ~ 1.4e-4)
      const fEst = bestF / (h * Math.sqrt(1 + 0.00014 * (h * h - 1)));
      const w = Math.min(bestMag / noise, 150) / h;
      sumW += w;
      sumF += w * fEst;
      separatedHits++;
    }
  }

  if (separatedHits >= 2 && sumW > 0) {
    const fReq = sumF / sumW;
    // Confirma que a frequência estimada da requinta está coerente (dentro de ±180 c de pairOctFreq)
    if (Math.abs(cents(fReq, pairOctFreq)) <= 180) {
      return fReq;
    }
  }
  return fDetected;
}

// Refinamento de frequência por regressão linear de inarmonicidade (zero-alloc via sc):
// Em cordas reais, f_h = h * f0 * sqrt(1 + B * h²)  =>  (f_h / h)² = f0² + (B * f0²) * h².
function refineFreqInharmonic(spec, fNsdf, clarity, clipped, n, sc) {
  const noise = Math.max(spec.noiseFloor, 1e-9);
  const maxMag = Math.max(spec.maxBandMag, 1e-12);
  const halfSpan = Math.min(fNsdf * 0.25, 22);

  // P0-3 (Viola Caipira): par oitavado tocado junto com requinta desafinada puxa h2/h4 e a autocorrelação.
  if (!clipped && fNsdf >= 70 && fNsdf <= 350) {
    const pk1Raw = peakInfoNear(spec, fNsdf, Math.min(fNsdf * 0.12, 16), sc.pkA);
    if (pk1Raw.matched && pk1Raw.mag / noise >= 18 && pk1Raw.mag / maxMag >= 0.14) {
      const f1 = pk1Raw.freq;
      const pk2Raw = peakInfoNear(spec, f1 * 2, Math.min(f1 * 0.18, 22), sc.pkB);
      const pk3Raw = peakInfoNear(spec, f1 * 3, Math.min(f1 * 0.15, 22), sc.pkC);
      if (
        pk2Raw.matched &&
        pk2Raw.mag / noise >= 22 &&
        pk2Raw.mag / maxMag >= 0.35 &&
        pk3Raw.matched &&
        pk3Raw.mag / noise >= 12 &&
        pk3Raw.mag / maxMag >= 0.04
      ) {
        const f3Est = pk3Raw.freq / 3;
        const f2Est = pk2Raw.freq / 2;
        const h13Diff = cents(f3Est, f1);
        const h12Signed = cents(f2Est, f1);
        const h12Diff = Math.abs(h12Signed);
        const nsdfSigned = cents(fNsdf, f1);
        const nsdfShift = Math.abs(nsdfSigned);
        if (h13Diff >= -3.5 && h13Diff <= 14 && h12Diff >= 14 && nsdfShift >= 8 && h12Signed * nsdfSigned > 0) {
          const w1 = Math.min(pk1Raw.mag / noise, 200);
          const w3 = Math.min(pk3Raw.mag / noise, 200) / 1.732;
          let sw = w1 + w3;
          let sx = w1 * 1 + w3 * 9;
          let sy = w1 * (f1 * f1) + w3 * (f3Est * f3Est);
          let sxx = w1 * 1 + w3 * 81;
          let sxy = w1 * 1 * (f1 * f1) + w3 * 9 * (f3Est * f3Est);
          const pk5Raw = peakInfoNear(spec, f1 * 5, Math.min(f1 * 0.18, 24), sc.pkD);
          if (pk5Raw.matched && pk5Raw.mag / noise >= 8 && pk5Raw.mag / maxMag >= 0.025) {
            const f5Est = pk5Raw.freq / 5;
            const h15Diff = cents(f5Est, f1);
            if (h15Diff >= -4 && h15Diff <= 25) {
              const w5 = Math.min(pk5Raw.mag / noise, 200) / 2.236;
              sw += w5;
              sx += w5 * 25;
              sy += w5 * (f5Est * f5Est);
              sxx += w5 * 625;
              sxy += w5 * 25 * (f5Est * f5Est);
            }
          }
          const det = sw * sxx - sx * sx;
          if (det > 1e-12) {
            let intercept = (sxx * sy - sx * sxy) / det;
            let slope = (sw * sxy - sx * sy) / det;
            let B = intercept > 0 ? slope / intercept : -1;
            if (B < 0) {
              B = 0;
              intercept = f1 * f1;
            }
            if (intercept > 0 && B <= 0.0012) {
              const f0Pure = Math.sqrt(intercept);
              if (Math.abs(cents(f0Pure, f1)) <= 3.5) {
                return f0Pure;
              }
            }
          }
          return f1;
        }
      }
    }
  }

  const isLowBass = fNsdf < 102 && clarity >= 0.90;
  const twoStringPull = !clipped && clarity < 0.86;
  const maxHarm = isLowBass ? 7 : 6;
  const minSnr = clipped ? 14.0 : isLowBass ? 9.5 : twoStringPull ? 10.0 : 12.0;
  const minRel = clipped ? 0.05 : isLowBass ? 0.035 : twoStringPull ? 0.04 : 0.045;
  const minDiffC = twoStringPull ? -36 : -14;
  const maxDiffC = isLowBass ? 26 : twoStringPull ? 40 : 22;

  const pts = sc.inharmPts;
  let ptCount = 0;
  for (let h = 1; h <= maxHarm; h++) {
    const target = fNsdf * h;
    if (target >= spec.half * spec.df * 0.92) break;
    const pk = peakInfoNear(spec, target, halfSpan, sc.pkA);
    if (!pk.matched) continue;
    const snr = pk.mag / noise;
    const rel = pk.mag / maxMag;
    if (snr < minSnr || rel < minRel) continue;
    const fEst = pk.freq / h;
    const diffC = cents(fEst, fNsdf);
    if (diffC >= minDiffC && diffC <= maxDiffC) {
      const slot = pts[ptCount++];
      slot.h = h;
      slot.x = h * h;
      slot.y = fEst * fEst;
      slot.fEst = fEst;
      slot.snr = snr;
      slot.rel = rel;
      slot.w = isLowBass ? Math.min(snr, 200) / Math.sqrt(h) : Math.min(snr, 250) / (h * Math.sqrt(h));
    }
  }

  if (ptCount < 2) return fNsdf;

  const hasStrongH1 = pts[0].h === 1 && pts[0].snr >= 28 && pts[0].rel >= 0.24;
  if (!hasStrongH1 && ptCount < 3) return fNsdf;
  // Em clipping (P1-6 rev3.5): só aplica correção inarmônica com 3+ harmônicos limpos ou h1 forte
  if (clipped && !hasStrongH1 && ptCount < 4) return fNsdf;

  const bestSol = sc.inharmBestSol;
  const tmpSol = sc.inharmSol;
  let activeCount = ptCount;
  fitInharmonicSubset(pts, ptCount, -1, hasStrongH1, bestSol);

  if ((!bestSol.valid || bestSol.maxRes > 1.6) && ptCount >= 4) {
    for (let drop = 0; drop < ptCount; drop++) {
      if (drop === 0 && hasStrongH1 && pts[0].h === 1) continue;
      if (fitInharmonicSubset(pts, ptCount, drop, hasStrongH1, tmpSol) && (!bestSol.valid || tmpSol.maxRes < bestSol.maxRes)) {
        bestSol.f0 = tmpSol.f0;
        bestSol.B = tmpSol.B;
        bestSol.maxRes = tmpSol.maxRes;
        bestSol.rmsRes = tmpSol.rmsRes;
        bestSol.valid = true;
        activeCount = ptCount - 1;
      }
    }
  }

  const isSubBass = fNsdf < 55;
  const maxAllowedRes = clipped
    ? 1.7
    : isSubBass
      ? (hasStrongH1 ? 1.2 : 2.1)
      : isLowBass
        ? 3.2
        : (clarity >= 0.95 ? 2.2 : 1.8);
  const maxAllowedRms = clipped
    ? 1.15
    : isSubBass
      ? (hasStrongH1 ? 0.8 : 1.35)
      : isLowBass
        ? 1.9
        : (clarity >= 0.95 ? 1.5 : 1.3);
  const maxAllowedShift = clipped
    ? 8
    : isSubBass && hasStrongH1
      ? 8
      : isLowBass
        ? 16
        : twoStringPull && hasStrongH1 && activeCount >= 3 && bestSol.valid && bestSol.maxRes <= 1.2 && bestSol.rmsRes <= 0.85
          ? 38
          : 12;
  if (bestSol.valid && bestSol.maxRes <= maxAllowedRes && bestSol.rmsRes <= maxAllowedRms) {
    if (bestSol.B < 2.5e-5 && clarity >= 0.94) {
      return fNsdf;
    }
    const shiftC = Math.abs(cents(bestSol.f0, fNsdf));
    if (shiftC <= maxAllowedShift) {
      return bestSol.f0;
    }
  }

  return fNsdf;
}

// ---------- NSDF + CMNDF via FFT (janela fixa W = N - maxTau, zero-alloc) ----------
function computeNsdfAndCmndf(x, n, maxTau, sc) {
  const W = n - maxTau;
  const fftSize = nextPow2(n);

  const reA = sc.reA;
  const imA = sc.imA;
  const reB = sc.reB;
  const imB = sc.imB;

  for (let i = 0; i < W; i++) {
    reA[i] = x[i];
    imA[i] = 0;
  }
  for (let i = W; i < fftSize; i++) {
    reA[i] = 0;
    imA[i] = 0;
  }
  for (let i = 0; i < n; i++) {
    reB[i] = x[i];
    imB[i] = 0;
  }
  for (let i = n; i < fftSize; i++) {
    reB[i] = 0;
    imB[i] = 0;
  }

  fftInPlace(reA, imA, fftSize, false);
  fftInPlace(reB, imB, fftSize, false);

  for (let i = 0; i < fftSize; i++) {
    const ar = reA[i];
    const ai = -imA[i];
    const br = reB[i];
    const bi = imB[i];
    reA[i] = ar * br - ai * bi;
    imA[i] = ar * bi + ai * br;
  }

  fftInPlace(reA, imA, fftSize, true);

  const prefix = sc.prefix;
  prefix[0] = 0;
  for (let i = 0; i < n; i++) {
    prefix[i + 1] = prefix[i] + x[i] * x[i];
  }
  const e1 = prefix[W];

  const nsdf = sc.nsdf;
  const cmndf = sc.cmndf;
  nsdf[0] = 1;
  cmndf[0] = 1;

  let runDiff = 0;
  for (let tau = 1; tau <= maxTau; tau++) {
    const e2 = prefix[W + tau] - prefix[tau];
    const denom = e1 + e2;
    const cc = reA[tau];
    nsdf[tau] = denom > 1e-12 ? (2 * cc) / denom : 0;
    const diff = Math.max(0, denom - 2 * cc);
    runDiff += diff;
    cmndf[tau] = runDiff > 1e-12 ? (diff * tau) / runDiff : 1;
  }

  sc.nsdfCmndfOut.nsdf = nsdf;
  sc.nsdfCmndfOut.cmndf = cmndf;
  return sc.nsdfCmndfOut;
}

function findLocalPeakNear(arr, approxTau, minTau, maxTau, relTol = 0.04, out = null) {
  const dst = out ?? { tau: -1, val: -Infinity };
  const span = Math.max(3, Math.round(approxTau * relTol));
  const lo = Math.max(minTau, Math.round(approxTau) - span);
  const hi = Math.min(maxTau, Math.round(approxTau) + span);
  let bestTau = -1;
  let bestVal = -Infinity;
  for (let t = lo; t <= hi; t++) {
    if (arr[t] > bestVal) {
      bestVal = arr[t];
      bestTau = t;
    }
  }
  if (bestTau <= lo || bestTau >= hi) {
    let t = bestTau;
    while (t > minTau && arr[t - 1] > arr[t] && Math.abs(t - approxTau) <= span * 1.6) t--;
    while (t < maxTau && arr[t + 1] > arr[t] && Math.abs(t - approxTau) <= span * 1.6) t++;
    bestTau = t;
    bestVal = arr[t];
  }
  dst.tau = bestTau;
  dst.val = bestVal;
  return dst;
}

function parabolicPeak(arr, tau, maxTau, out = null) {
  const dst = out ?? { tau: 0, val: 0 };
  if (tau <= 1 || tau >= maxTau) {
    dst.tau = tau;
    dst.val = arr[tau];
    return dst;
  }
  const y0 = arr[tau - 1];
  const y1 = arr[tau];
  const y2 = arr[tau + 1];
  const denom = 2 * (y0 - 2 * y1 + y2);
  if (denom >= -1e-12) {
    dst.tau = tau;
    dst.val = y1;
    return dst;
  }
  let delta = (y0 - y2) / denom;
  if (delta < -0.5) delta = -0.5;
  else if (delta > 0.5) delta = 0.5;
  const val = y1 - 0.25 * (y0 - y2) * delta;
  dst.tau = tau + delta;
  dst.val = val;
  return dst;
}

function parabolicValley(arr, tau, maxTau, out = null) {
  const dst = out ?? { tau: 0, val: 0 };
  if (tau <= 1 || tau >= maxTau) {
    dst.tau = tau;
    dst.val = arr[tau];
    return dst;
  }
  const y0 = arr[tau - 1];
  const y1 = arr[tau];
  const y2 = arr[tau + 1];
  const denom = 2 * (y0 - 2 * y1 + y2);
  if (denom <= 1e-12) {
    dst.tau = tau;
    dst.val = y1;
    return dst;
  }
  let delta = (y0 - y2) / denom;
  if (delta < -0.5) delta = -0.5;
  else if (delta > 0.5) delta = 0.5;
  const val = y1 - 0.25 * (y0 - y2) * delta;
  dst.tau = tau + delta;
  dst.val = val;
  return dst;
}

// Estimador YIN independente (CMNDF com limiar adaptativo + busca de vale local + interpolação parabólica)
function extractYinCandidate(cmndf, minTau, maxTau, calcMaxTau, sr, out = null, paraScratch = null) {
  let minVal = Infinity;
  let minTauIdx = -1;
  for (let tau = minTau; tau <= maxTau; tau++) {
    const v = cmndf[tau];
    if (v < minVal) {
      minVal = v;
      minTauIdx = tau;
    }
  }
  if (minTauIdx < minTau || minVal > 0.65) {
    return null;
  }
  const thr = Math.min(0.32, Math.max(0.11, minVal + 0.08));
  let chosen = -1;
  for (let tau = minTau; tau <= maxTau; tau++) {
    if (cmndf[tau] < thr) {
      while (tau + 1 <= maxTau && cmndf[tau + 1] <= cmndf[tau]) {
        tau++;
      }
      chosen = tau;
      break;
    }
  }
  if (chosen < minTau) {
    chosen = minTauIdx;
  }
  const ref = parabolicValley(cmndf, chosen, calcMaxTau, paraScratch);
  const dst = out ?? { tau: 0, refinedTau: 0, val: 0, freq: 0 };
  dst.tau = chosen;
  dst.refinedTau = ref.tau;
  dst.val = Math.max(0, ref.val);
  dst.freq = sr / ref.tau;
  return dst;
}

// Preenche 16 bandas logarítmicas de energia PRÉ-AGC (escaladas por invGain) para fluxo espectral real (P0-2)
function fillFluxBands(spec, minF, maxF, outBands, scale = 1) {
  const loF = Math.max(40, minF);
  const hiF = Math.max(loF * 2, Math.min(2000, maxF * 2.2));
  const logLo = Math.log(loF);
  const logStep = (Math.log(hiF) - logLo) / outBands.length;
  for (let k = 0; k < outBands.length; k++) {
    const f0 = Math.exp(logLo + k * logStep);
    const f1 = Math.exp(logLo + (k + 1) * logStep);
    const b0 = Math.max(1, Math.floor(f0 / spec.df));
    const b1 = Math.min(spec.half, Math.ceil(f1 / spec.df));
    let sumSq = 0;
    for (let b = b0; b <= b1; b++) {
      const m = spec.mag[b];
      sumSq += m * m;
    }
    outBands[k] = Math.sqrt(sumSq) * scale;
  }
}

// P0-3 (rev3.5): Quando um bordão suave (E2/A2/D3) é tocado enquanto uma prima forte (G3/B3/E4) ainda canta,
// a autocorrelação temporal fica dominada pela prima. No espectro da janela completa (8192), os harmônicos do
// bordão novo (h=2..5, que passam intactos pelo filtro 145 Hz do iPhone!) ficam completamente separados dos
// harmônicos da prima (k * prevTrebleFreq). Essa busca espectral encontra o bordão novo sem nunca aceitar
// suboitavas da prima (0.5x ou 0.333x)!
function resolveNewBassUnderTreble(spec, minF, prevTrebleFreq, sc) {
  const maxCandF = prevTrebleFreq * 0.76;
  if (maxCandF <= minF * 1.05) return 0;
  const noise = Math.max(spec.noiseFloor, 1e-9);
  const maxMag = Math.max(spec.maxBandMag, 1e-12);
  const df = spec.df;

  // Coleta picos espectrais fortes que NÃO pertencem aos harmônicos da prima (k * prevTrebleFreq)
  // e testa seus sub-múltiplos (1, 2, 3) como candidatas de fundamental f_b em [minF, maxCandF].
  const bLo = Math.max(2, Math.floor(minF / df));
  const bHi = Math.min(spec.half - 2, Math.ceil((maxCandF * 3.15) / df));
  let bestF = 0;
  let bestScore = 0;

  for (let b = bLo; b <= bHi; b++) {
    const m = spec.mag[b];
    if (m < spec.mag[b - 1] || m < spec.mag[b + 1]) continue;
    const snr = m / noise;
    if (snr < 6.5 || m < maxMag * 0.035) continue;
    const pk = peakInfoNear(spec, b * df, df * 1.8, sc.pkA);
    if (!pk.matched) continue;

    // Ignora picos que pertencem à série harmônica da prima
    const kNear = Math.round(pk.freq / prevTrebleFreq);
    if (kNear >= 1 && Math.abs(cents(pk.freq, kNear * prevTrebleFreq)) <= 45) continue;

    // Testa fCand = pk.freq / div (div = 1, 2, 3) para capturar bordões cuja fundamental foi atenuada pelo mic 145 Hz!
    for (let div = 1; div <= 3; div++) {
      const fCand = pk.freq / div;
      if (fCand < minF || fCand > maxCandF) continue;
      // NUNCA aceitar suboitava da prima (0.5x ou 0.333x)
      if (Math.abs(cents(fCand, prevTrebleFreq * 0.5)) <= 55) continue;
      if (Math.abs(cents(fCand, prevTrebleFreq / 3)) <= 55) continue;

      let nonTrebleEnergy = 0;
      let nonTrebleStrong = 0;
      let hasH2OrH1 = false;
      let hasOddAbove1 = false;
      const maxH = Math.min(6, Math.floor((spec.half * df * 0.9) / fCand));
      const halfSpan = Math.min(fCand * 0.22, 18);
      for (let h = 1; h <= maxH; h++) {
        const fh = fCand * h;
        const kp = Math.round(fh / prevTrebleFreq);
        const collidesTreble = kp >= 1 && Math.abs(cents(fh, kp * prevTrebleFreq)) <= 50;
        if (collidesTreble) continue;
        const pkh = peakInfoNear(spec, fh, halfSpan, sc.pkB);
        if (!pkh.matched) continue;
        const s = pkh.mag / noise;
        const rel = pkh.mag / maxMag;
        if (s >= 5.5 && rel >= 0.025) {
          nonTrebleStrong++;
          const clean = Math.max(0, pkh.mag - noise * 1.4);
          nonTrebleEnergy += clean * clean;
          if (h === 1 || h === 2) hasH2OrH1 = true;
          if (h === 3 || h === 5) hasOddAbove1 = true;
        }
      }

      // Exige >= 3 harmônicos independentes da prima, incluindo h1/h2 E um ímpar (h3 ou h5) para evitar erro de oitava!
      if (nonTrebleStrong >= 3 && hasH2OrH1 && hasOddAbove1 && nonTrebleEnergy > bestScore) {
        bestScore = nonTrebleEnergy;
        // Estima frequência exata pelo h2/h3 limpo (ou h1 se forte)
        const pk1 = peakInfoNear(spec, fCand, halfSpan, sc.pkC);
        const pk2 = peakInfoNear(spec, fCand * 2, halfSpan, sc.pkD);
        if (pk1.matched && pk1.mag / noise >= 12 && pk1.mag / maxMag >= 0.08) {
          bestF = pk1.freq;
        } else if (pk2.matched && pk2.mag / noise >= 10) {
          bestF = pk2.freq / 2;
        } else {
          bestF = fCand;
        }
      }
    }
  }

  return bestF;
}

// ---------- Detecção de pitch em um frame (função pura) ----------
export function detectPitch(buf, sr, opts = {}) {
  const nRaw = buf ? buf.length : 0;
  if (nRaw < 512 || !sr || sr <= 0) return null;

  const minF = opts.minF ?? 65;
  const maxF = opts.maxF ?? 1000;
  const minRms = opts.minRms ?? 0.0005;
  const noiseFloor = opts.noiseFloor ?? 0;
  const snrGate = opts.snrGate ?? 1.8;
  const minClarity = opts.minClarity ?? 0.45;
  const checkAttack = opts.checkAttack ?? true;
  const fluxBandsOut = opts.fluxBandsOut ?? null;
  const prevTrackedFreq = opts.prevTrackedFreq ?? 0;
  const highOnsetFreqHint = opts.highOnsetFreqHint ?? 0;
  const lowOnsetPrevFreq = opts.lowOnsetPrevFreq ?? 0;
  const octavePairBaseFreq = opts.octavePairBaseFreq ?? 0;
  const octavePairOctFreq = opts.octavePairOctFreq ?? 0;
  const notchFreqs = opts.notchFreqs ?? null;
  const notchCount = opts.notchCount ?? 0;
  const reuseResult = Boolean(opts.reuseResult);

  const sc = getScratch(nRaw);

  // 1. Remove DC offset e mede RMS bruto, pico, extremos e clipping (simétrico e assimétrico)
  let mean = 0;
  for (let i = 0; i < nRaw; i++) mean += buf[i];
  mean /= nRaw;

  const clean = sc.clean;
  let sumSq = 0;
  let peak = 0;
  let maxPosRaw = -Infinity;
  let minNegRaw = Infinity;
  let hardClipCount = 0;
  for (let i = 0; i < nRaw; i++) {
    const rawV = buf[i];
    const rawAbs = Math.abs(rawV);
    if (rawAbs >= 0.97) hardClipCount++;
    if (rawV > maxPosRaw) maxPosRaw = rawV;
    if (rawV < minNegRaw) minNegRaw = rawV;
    const v = rawV - mean;
    clean[i] = v;
    sumSq += v * v;
    const av = Math.abs(v);
    if (av > peak) peak = av;
  }
  const rms = Math.sqrt(sumSq / nRaw);
  const clipped = detectClipping(buf, nRaw, mean, rms, maxPosRaw, minNegRaw, hardClipCount);

  // 2. Gate de ruído relativo ao ruído ambiente medido
  const gateThreshold = Math.max(minRms, noiseFloor * snrGate);
  if (rms < gateThreshold) return null;

  // 3. Análise temporal em 4 quartos para lidar com transiente de ataque intra-buffer
  // e rejeitar impactos percussivos curtos (batidas no tampo do violão — P1-3 / P1-5)
  let workOffset = 0;
  let n = nRaw;
  let envelopeFlat = false;
  let strictEnvelopeFlat = false;
  let qRms0 = 0, qRms1 = 0, qRms2 = 0, qRms3 = 0;
  let qMaxEarly = 0;
  if (checkAttack && nRaw >= 2048) {
    const qLen = nRaw >> 2;
    let qPk0 = 0, qPk1 = 0;
    for (let q = 0; q < 4; q++) {
      let s = 0;
      let pk = 0;
      const off = q * qLen;
      for (let i = 0; i < qLen; i++) {
        const v = clean[off + i];
        s += v * v;
        const av = Math.abs(v);
        if (av > pk) pk = av;
      }
      const qr = Math.sqrt(s / qLen);
      if (q === 0) { qRms0 = qr; qPk0 = pk; }
      else if (q === 1) { qRms1 = qr; qPk1 = pk; }
      else if (q === 2) { qRms2 = qr; }
      else qRms3 = qr;
    }

    const qMin = Math.min(qRms0, qRms1, qRms2, qRms3);
    const qMax = Math.max(qRms0, qRms1, qRms2, qRms3);
    envelopeFlat = qMin > 0 && (qMax / qMin) < 1.18;
    strictEnvelopeFlat = qMin > 0 && (qMax / qMin) < 1.07;

    const prevMax = Math.max(qRms0, qRms1, qRms2);
    if (qRms3 > prevMax * 3.2 && qRms2 < gateThreshold * 1.2) {
      return null;
    }

    let a = qRms0, b = qRms1, c = qRms2, d = qRms3;
    if (a > b) { const t = a; a = b; b = t; }
    if (c > d) { const t = c; c = d; d = t; }
    if (a > c) { const t = a; a = c; c = t; }
    if (b > d) { const t = b; b = d; d = t; }
    if (b > c) { const t = b; b = c; c = t; }
    const quietMed = 0.5 * (a + b);
    if (d > Math.max(minRms, quietMed) * 6.5 && c < gateThreshold * 1.1) {
      return null;
    }

    // P1-3 / P1-5: Rejeita batidas percussivas no tampo (amortecem em ~30-50 ms sem sustentação tonal)
    const maxEarly = Math.max(qRms0, qRms1);
    qMaxEarly = maxEarly;
    const percussiveQ0 =
      qRms0 > qRms2 * 3.0 &&
      qRms1 > qRms3 * 2.8 &&
      qRms3 < qRms0 * 0.24;
    const percussiveQ1 =
      qRms0 < gateThreshold * 2.0 &&
      qRms1 > qRms3 * 2.5 &&
      qRms2 > qRms3 * 1.5 &&
      qRms3 < qRms1 * 0.42;
    const percussiveQ2 =
      qRms0 < gateThreshold * 1.8 &&
      qRms1 < gateThreshold * 1.8 &&
      qRms2 > qRms3 * 1.85;
    const percussiveFast =
      maxEarly > gateThreshold * 2.0 &&
      qRms2 < maxEarly * 0.46 &&
      qRms3 < maxEarly * 0.22 &&
      qRms2 > qRms3 * 1.4;
    if (percussiveQ0 || percussiveQ1 || percussiveQ2 || percussiveFast) {
      return null;
    }

    const attackInQ0 =
      (qRms0 > qRms1 * 1.55 || qPk0 > qPk1 * 1.85) &&
      qRms1 >= gateThreshold &&
      qRms2 >= gateThreshold * 0.75;
    const silenceInQ0 =
      qRms0 < gateThreshold * 1.1 &&
      qRms2 >= gateThreshold * 1.4 &&
      qRms3 >= gateThreshold * 1.4;

    if (attackInQ0 || silenceInQ0) {
      workOffset = qLen;
      n = nRaw - qLen;
    }
  }

  // 4. Ganho Digital Automático (AGC)
  let workSq = 0;
  for (let i = 0; i < n; i++) {
    const v = clean[workOffset + i];
    workSq += v * v;
  }
  const workRms = Math.sqrt(workSq / n);
  if (workRms < minRms * 0.5) return null;

  const targetRms = 0.15;
  const maxGain = 60;
  const gainApplied = Math.min(maxGain, Math.max(0.25, targetRms / workRms));
  const x = sc.x;
  for (let i = 0; i < n; i++) {
    x[i] = clean[workOffset + i] * gainApplied;
  }

  // P1-6 (rev4.0): atenua picos estacionários calibrados da sala (ex.: rede 50/60 Hz e harmônicos)
  // com filtro notch estreito (Q=22) in-place e zero alocação, preservando notas reais e seus harmônicos.
  if (notchFreqs && notchCount > 0) {
    for (let k = 0; k < notchCount; k++) {
      const f0 = notchFreqs[k];
      if (!(f0 > 20 && f0 < sr * 0.42)) continue;
      const w0 = (2 * Math.PI * f0) / sr;
      const cosW = Math.cos(w0);
      const alpha = Math.sin(w0) / 44; // Q = 22
      const invA0 = 1 / (1 + alpha);
      const b0 = invA0;
      const b1 = (-2 * cosW) * invA0;
      const b2 = invA0;
      const a1 = (-2 * cosW) * invA0;
      const a2 = (1 - alpha) * invA0;
      let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      for (let i = 0; i < n; i++) {
        const x0 = x[i];
        const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
        x2 = x1; x1 = x0; y2 = y1; y1 = y0;
        x[i] = y0;
      }
    }
    let postSq = 0;
    for (let i = 0; i < n; i++) postSq += x[i] * x[i];
    const postRms = Math.sqrt(postSq / n);
    // Se quase toda a energia era o zumbido calibrado, rejeita; senão renormaliza para NSDF/FFT
    if (postRms < Math.max(minRms * gainApplied * 0.8, targetRms * 0.14)) {
      return null;
    }
    const postGain = Math.min(4.0, targetRms / postRms);
    if (postGain > 1.05) {
      for (let i = 0; i < n; i++) x[i] *= postGain;
    }
  }

  // 5. Calcula NSDF (MPM) e CMNDF (YIN) em janela fixa via FFT
  const minTau = Math.max(2, Math.floor(sr / maxF));
  const maxTau = Math.min(Math.floor(sr / minF), Math.floor(n * 0.47));
  if (maxTau <= minTau + 4) return null;

  const calcMaxTau = Math.min(maxTau + 2, Math.floor(n * 0.48));
  const { nsdf, cmndf } = computeNsdfAndCmndf(x, n, calcMaxTau, sc);

  // 6. Extrai picos positivos genuínos (Key Maxima do MPM) em buffers pré-alocados
  const peakTaus = sc.peakTaus;
  const peakVals = sc.peakVals;
  let peakCount = 0;
  let inPositive = false;
  let passedFirstZero = false;
  let curBestTau = -1;
  let curBestVal = -Infinity;

  for (let tau = 1; tau <= maxTau; tau++) {
    const v = nsdf[tau];
    if (!passedFirstZero) {
      if (v <= 0) passedFirstZero = true;
      continue;
    }
    if (v > 0) {
      if (!inPositive) {
        inPositive = true;
        curBestTau = tau;
        curBestVal = v;
      } else if (v > curBestVal) {
        curBestTau = tau;
        curBestVal = v;
      }
    } else if (inPositive) {
      if (curBestVal >= 0.2 && isTrueLocalPeakAt(nsdf, curBestTau, minTau, maxTau, calcMaxTau) && peakCount < peakTaus.length) {
        peakTaus[peakCount] = curBestTau;
        peakVals[peakCount] = curBestVal;
        peakCount++;
      }
      inPositive = false;
    }
  }
  if (inPositive && curBestVal >= 0.2 && isTrueLocalPeakAt(nsdf, curBestTau, minTau, maxTau, calcMaxTau) && peakCount < peakTaus.length) {
    peakTaus[peakCount] = curBestTau;
    peakVals[peakCount] = curBestVal;
    peakCount++;
  }

  if (peakCount === 0) return null;

  let globalTau = peakTaus[0];
  let globalVal = peakVals[0];
  for (let i = 1; i < peakCount; i++) {
    if (peakVals[i] > globalVal) {
      globalVal = peakVals[i];
      globalTau = peakTaus[i];
    }
  }

  if (globalVal < minClarity) return null;

  // 7. Calcula espectro de magnitude para rejeição de ruído puro, fluxo pré-AGC (P0-2) e votação espectral
  const spec = computeSpectrum(x, n, sr, sc, minF, maxF, false);
  if (fluxBandsOut) {
    // P0-2 CORRIGIDO: escala por 1 / gainApplied para refletir energia acústica real (pré-AGC)!
    fillFluxBands(spec, minF, maxF, fluxBandsOut, 1 / gainApplied);
  }
  const spectralTonality = spec.noiseFloor > 1e-12 ? spec.maxBandMag / spec.noiseFloor : 0;

  if (spectralTonality < 5.5 && globalVal < 0.72) return null;
  if (spectralTonality < 4.0) return null;

  const adaptiveK = globalVal > 0.85 ? 0.88 : 0.80;

  let chosenTau = globalTau;
  let chosenVal = globalVal;
  for (let i = 0; i < peakCount; i++) {
    if (peakVals[i] >= globalVal * adaptiveK) {
      chosenTau = peakTaus[i];
      chosenVal = peakVals[i];
      break;
    }
  }

  // Estimador 1 (MPM) e Estimador 2 (YIN independente) — zero-alloc via sc
  const mpmRef = parabolicPeak(nsdf, chosenTau, calcMaxTau, sc.paraOut);
  const mpmFreq = sr / mpmRef.tau;
  const yinCand = extractYinCandidate(cmndf, minTau, maxTau, calcMaxTau, sr, sc.yinOut, sc.paraOut);
  const yinFreqRaw = yinCand ? yinCand.freq : null;

  // Votação inicial MPM vs YIN quando divergem (> 25 cents) e YIN tem vale forte:
  if (yinCand && yinCand.val < 0.28 && Math.abs(cents(mpmFreq, yinCand.freq)) > 25) {
    const yinNsdfPeak = findLocalPeakNear(nsdf, yinCand.tau, minTau, maxTau, 0.04, sc.localPkA);
    if (
      yinNsdfPeak.tau >= minTau &&
      isTrueLocalPeakAt(nsdf, yinNsdfPeak.tau, minTau, maxTau, calcMaxTau) &&
      yinNsdfPeak.val >= Math.max(minClarity, chosenVal * 0.82)
    ) {
      const fM = sr / chosenTau;
      const fY = sr / yinNsdfPeak.tau;
      const ratio = fY / fM;
      if (Math.abs(ratio - 2) > 0.08 && Math.abs(ratio - 0.5) > 0.04 && Math.abs(ratio - 3) > 0.12) {
        const heM = harmonicEnergyOf(spec, fM, 5, sc.heA, sc.pkA);
        const heY = harmonicEnergyOf(spec, fY, 5, sc.heB, sc.pkA);
        const scoreM = heM.energy * (0.65 + 0.35 * chosenVal) * (1 - Math.min(0.6, cmndf[chosenTau]));
        const scoreY = heY.energy * (0.65 + 0.35 * yinNsdfPeak.val) * (1 - Math.min(0.6, yinCand.val));
        if (scoreY > scoreM * 1.25 && heY.strongCount >= 1) {
          chosenTau = yinNsdfPeak.tau;
          chosenVal = yinNsdfPeak.val;
        }
      }
    }
  }

  // 8A. Passo de descida (evitar erro de oitava PARA CIMA quando a fundamental é fraca):
  let improved = true;
  let guard = 0;
  while (improved && guard < 3) {
    improved = false;
    guard++;
    for (let mi = 0; mi < SUB_MULTS_23.length; mi++) {
      const m = SUB_MULTS_23[mi];
      const targetTau = chosenTau * m;
      if (targetTau > maxTau - 2) continue;
      const fSub = sr / targetTau;
      if (fSub < minF) continue;

      const subPeak = findLocalPeakNear(nsdf, targetTau, minTau, maxTau, 0.04, sc.localPkA);
      const minSubVal = m === 2 ? Math.max(minClarity, chosenVal * 0.62) : Math.max(minClarity, chosenVal * 0.78);
      if (
        subPeak.tau < minTau ||
        !isTrueLocalPeakAt(nsdf, subPeak.tau, minTau, maxTau, calcMaxTau) ||
        subPeak.val < minSubVal
      ) {
        continue;
      }

      const ev = analyzeSubharmonicEvidence(spec, fSub, m, x, n, sr, clipped, sc.evOtherOut, sc.pkA);

      // Se a NSDF de fSub está entre 0.62x e 0.78x da de 2*fSub (ex.: interferência de 2ª corda em quinta 1.5x),
      // só aceita descer com prova espectral forte de f0 + h3 reais presentes!
      if (
        m === 2 &&
        subPeak.val < chosenVal * 0.78 &&
        !(ev.f0Snr >= 6.0 && ev.f0Rel >= 0.08 && ev.h3Snr >= 6.0 && ev.h3Rel >= 0.18 && ev.nonMultRatio >= 0.20)
      ) {
        continue;
      }

      // Bloqueia ressonância de corpo comprovada por Goertzel e corda aguda 1:2 dominante (P0-2)
      if (ev.bodyResonanceLike || ev.risingOctaveOverDecay || ev.octaveStringDominant) continue;

      // Bloqueia fundamental virtual ou segunda corda aguda dominante (P0-2 / P0-3 rev3.0:
      // permite descer para D3 quando A3 residual cai em 1.5*D3 se f0 E h3 reais estão presentes)
      const f0Real = ev.f0Snr >= 6.0 && ev.f0Rel >= 0.05;
      const minNonMultWithInter = f0Real && ev.h3Snr >= 6.0 && ev.h3Rel >= 0.15 ? 0.18 : 0.35;
      if (ev.interStrongCount >= 1 && (!f0Real || ev.nonMultRatio < minNonMultWithInter)) {
        continue;
      }

      if (m === 2) {
        // P0-2 / P0-3: protege E2->E4, pares 1:2 e quintas 2:3 (DADGAD/Open G/Open D: 2f+3f sem f0 e sem h5)
        // P1-3 (rev4.0): não bloqueia descida no perfil boca L/3 (h3~0) quando a NSDF no período grave é claramente superior e f0Snr é real
        const strongNsdfSubGain = subPeak.val > chosenVal + 0.012 && ev.f0Snr >= 6.0 && ev.f0Rel >= 0.03;
        if (ev.nonMultRatio < 0.022 && ev.f0Rel < 0.13 && !strongNsdfSubGain) continue;
        if (!strongNsdfSubGain && ev.h4Rel >= ev.h2Rel * 0.25 && ev.f0Rel < 0.13 && ev.nonMultRatio < 0.035 && ev.h3Rel < 0.06) {
          continue;
        }
        if (!f0Real && !strongNsdfSubGain) {
          if (ev.h3Snr < 4.5 && ev.strongOddAbove1 < 2) continue;
          // Quinta justa 2:3 (ex.: D3+A3 -> MDC D2, G3+D4 -> MDC G2): f0 ausente, h5 ausente e h6 forte (harmônico comum 3*(2f)=2*(3f))!
          if (
            ev.h2Snr >= 5.0 &&
            ev.h3Snr >= 5.0 &&
            ev.h6Snr >= 4.5 &&
            ev.h5Snr < 3.8 &&
            ev.h5Rel < Math.max(0.03, ev.h6Rel * 0.28) &&
            (ev.h4Rel >= 0.14 || ev.h6Rel >= 0.10)
          ) {
            continue;
          }
        }
      }

      if (m === 3) {
        // P0-2: protege E2->B3 e A2->E4 (razão 1:3)
        if (ev.h6Rel >= ev.h3Rel * 0.25 && ev.nonMultRatio < 0.34) {
          continue;
        }
        if (!((ev.f0Snr >= 5.0 && ev.f0Rel >= 0.04) || (ev.h2Snr >= 5.0 && ev.h2Rel >= 0.08 && ev.interStrongCount === 0))) {
          continue;
        }
      }

      const nsdfClearlyBetter = subPeak.val > chosenVal + 0.035;
      const nsdfSubEdge = subPeak.val > chosenVal + 0.012 && ev.f0Snr >= 6.0 && ev.f0Rel >= 0.03 && !ev.bodyResonanceLike;
      const spectralStrong =
        m === 2
          ? (ev.strongNonMultCount >= 2 && ev.nonMultRatio >= 0.03) ||
            (f0Real && ev.h3Snr >= 4.0 && ev.nonMultRatio >= 0.04 && subPeak.val >= chosenVal - 0.008) ||
            (ev.nonMultRatio >= 0.04 && ev.maxNonMultSnr >= 5.5 && ev.strongOddAbove1 >= 1)
          : (ev.strongNonMultCount >= 2 && ev.nonMultRatio >= 0.035) ||
            (ev.strongNonMultCount >= 3 && ev.nonMultRatio >= 0.02);

      const nsdfSupportsSub =
        subPeak.val >= chosenVal - 0.015 ||
        (subPeak.val >= chosenVal * 0.90 && ev.nonMultRatio >= 0.05 && ev.strongNonMultCount >= 2) ||
        (m === 2 &&
          subPeak.val >= chosenVal * 0.62 &&
          f0Real &&
          ev.f0Rel >= 0.08 &&
          ev.h3Snr >= 6.0 &&
          ev.h3Rel >= 0.18 &&
          ev.nonMultRatio >= 0.20);

      if ((nsdfClearlyBetter && (ev.strongOddAbove1 >= 1 || (ev.f0Snr >= 6.0 && ev.f0Rel >= 0.03 && !ev.bodyResonanceLike))) ||
          nsdfSubEdge ||
          (nsdfSupportsSub && spectralStrong)) {
        chosenTau = subPeak.tau;
        chosenVal = subPeak.val;
        improved = true;
        break;
      }
    }
  }

  // 8B. Passo de subida: corrige ressonância de corpo (P0-1), corda aguda harmônica sobre bordão residual (P0-2: 4x, 3x, 2x)
  // e fundamental virtual quando duas cordas soam juntas.
  let phantomResolvedFreq = null;
  improved = true;
  guard = 0;
  while (improved && guard < 3) {
    improved = false;
    guard++;
    const fLow = sr / chosenTau;
    const ev2 = analyzeSubharmonicEvidence(spec, fLow, 2, x, n, sr, clipped, sc.ev2Out, sc.pkA);

    // Caso 1: Ressonância de corpo comprovada em fLow (72..135 Hz)
    if (ev2.bodyResonanceLike && fLow * 2 <= maxF) {
      const hiPeak = findLocalPeakNear(nsdf, chosenTau / 2, minTau, maxTau, 0.04, sc.localPkA);
      if (hiPeak.tau >= minTau && isTrueLocalPeakAt(nsdf, hiPeak.tau, minTau, maxTau, calcMaxTau) && hiPeak.val >= Math.max(0.32, chosenVal * 0.52)) {
        chosenTau = hiPeak.tau;
        chosenVal = hiPeak.val;
        improved = true;
        continue;
      }
    }

    // Caso 2 (P0-2 / P0-3): Corda aguda dominante em múltiplo 4x, 3x, 2x ou não-inteiro (bordão forte -> prima suave)
    const fLowIsPrevString = prevTrackedFreq > 0 && Math.abs(cents(fLow, prevTrackedFreq)) <= 65;
    let promoted = false;
    const twoXLooksFundamental =
      ev2.h2Snr >= 8.0 &&
      ((ev2.h2Rel >= ev2.h4Rel * 0.85 && ev2.h6Rel >= ev2.h4Rel * 0.30) ||
        (ev2.f0Snr < 5.0 && ev2.h2Rel >= 0.14));
    const hintMatch4 =
      !twoXLooksFundamental &&
      fLowIsPrevString &&
      highOnsetFreqHint > 0 &&
      (Math.abs(cents(fLow * 4, highOnsetFreqHint)) <= 185 ||
        Math.abs(cents(fLow * 8, highOnsetFreqHint)) <= 185);
    if (fLow * 4 <= maxF && ev2.h4Rel >= (hintMatch4 ? 0.12 : 0.24) && ev2.h8Rel >= ev2.h4Rel * (hintMatch4 ? 0.10 : 0.20)) {
      const ev4 = analyzeSubharmonicEvidence(spec, fLow, 4, x, n, sr, clipped, sc.evOtherOut, sc.pkA);
      let promote4 = !twoXLooksFundamental && ev2.h4Rel >= 0.45 && ev4.multEnergy > ev4.nonMultEnergy * 1.9;
      if (!promote4 && hintMatch4 && ev2.h4Rel >= 0.12 && ev4.multEnergy > ev4.nonMultEnergy * 0.08) {
        promote4 = true;
      }
      if (!promote4 && !twoXLooksFundamental && !clipped && n >= 2048 && ev2.f0Snr >= 5.5 && ev2.h4Rel >= 0.40 && ev4.multEnergy > ev4.nonMultEnergy * 0.50) {
        const halfN = n >> 1;
        const eLow1 = goertzelMag(x, 0, halfN, fLow, sr);
        const eLow2 = goertzelMag(x, halfN, halfN, fLow, sr);
        const eHi1 = goertzelMag(x, 0, halfN, fLow * 4, sr);
        const eHi2 = goertzelMag(x, halfN, halfN, fLow * 4, sr);
        const rL = eLow1 > 1e-9 ? eLow2 / eLow1 : 1;
        const rH = eHi1 > 1e-9 ? eHi2 / eHi1 : 1;
        if (rH > 1.30 && rH > rL * 1.45 && rL < 0.95) promote4 = true;
      }
      if (promote4) {
        const pk1 = peakInfoNear(spec, fLow * 4, Math.min(fLow * 0.8, 22), sc.pkA);
        const hiPeak = findLocalPeakNear(nsdf, chosenTau / 4, minTau, maxTau, 0.04, sc.localPkA);
        if (hintMatch4 && pk1.matched && pk1.mag >= spec.maxBandMag * 0.08) {
          phantomResolvedFreq = pk1.freq;
          promoted = true;
        } else if (hiPeak.tau >= minTau && isTrueLocalPeakAt(nsdf, hiPeak.tau, minTau, maxTau, calcMaxTau) && hiPeak.val >= 0.34) {
          chosenTau = hiPeak.tau;
          chosenVal = hiPeak.val;
          improved = true;
          promoted = true;
        } else if (pk1.matched && pk1.mag >= spec.maxBandMag * (hintMatch4 ? 0.08 : 0.18)) {
          phantomResolvedFreq = pk1.freq;
          promoted = true;
        }
      }
    }
    if (promoted) {
      if (phantomResolvedFreq) break;
      continue;
    }

    // 2b. Checa múltiplo 3x
    const hintMatch3 =
      fLowIsPrevString &&
      highOnsetFreqHint > 0 &&
      (Math.abs(cents(fLow * 3, highOnsetFreqHint)) <= 185 ||
        Math.abs(cents(fLow * 6, highOnsetFreqHint)) <= 185);
    if (fLow * 3 <= maxF && ev2.h3Rel >= (hintMatch3 ? 0.12 : 0.24) && ev2.h6Rel >= ev2.h3Rel * (hintMatch3 ? 0.10 : 0.22)) {
      const ev3 = analyzeSubharmonicEvidence(spec, fLow, 3, x, n, sr, clipped, sc.evOtherOut, sc.pkA);
      let promote3 = ev2.h3Rel >= 0.45 && ev3.multEnergy > ev3.nonMultEnergy * 2.0;
      if (!promote3 && hintMatch3 && ev2.h3Rel >= 0.12 && ev3.multEnergy > ev3.nonMultEnergy * 0.08) {
        promote3 = true;
      }
      if (!promote3 && !clipped && n >= 2048 && ev2.f0Snr >= 5.5 && ev2.h3Rel >= 0.55 && ev3.multEnergy > ev3.nonMultEnergy * 0.85) {
        const halfN = n >> 1;
        const eLow1 = goertzelMag(x, 0, halfN, fLow, sr);
        const eLow2 = goertzelMag(x, halfN, halfN, fLow, sr);
        const eHi1 = goertzelMag(x, 0, halfN, fLow * 3, sr);
        const eHi2 = goertzelMag(x, halfN, halfN, fLow * 3, sr);
        const rL = eLow1 > 1e-9 ? eLow2 / eLow1 : 1;
        const rH = eHi1 > 1e-9 ? eHi2 / eHi1 : 1;
        if (rH > 1.35 && rH > rL * 1.50 && rL < 0.95) promote3 = true;
      }
      if (promote3) {
        const pk1 = peakInfoNear(spec, fLow * 3, Math.min(fLow * 0.6, 22), sc.pkA);
        const hiPeak = findLocalPeakNear(nsdf, chosenTau / 3, minTau, maxTau, 0.04, sc.localPkA);
        if (hintMatch3 && pk1.matched && pk1.mag >= spec.maxBandMag * 0.08) {
          phantomResolvedFreq = pk1.freq;
          promoted = true;
        } else if (hiPeak.tau >= minTau && isTrueLocalPeakAt(nsdf, hiPeak.tau, minTau, maxTau, calcMaxTau) && hiPeak.val >= 0.34) {
          chosenTau = hiPeak.tau;
          chosenVal = hiPeak.val;
          improved = true;
          promoted = true;
        } else if (pk1.matched && pk1.mag >= spec.maxBandMag * (hintMatch3 ? 0.08 : 0.18)) {
          phantomResolvedFreq = pk1.freq;
          promoted = true;
        }
      }
    }
    if (promoted) {
      if (phantomResolvedFreq) break;
      continue;
    }

    // 2c. Checa múltiplo 2x
    const hintMatch2 =
      fLowIsPrevString &&
      highOnsetFreqHint > 0 &&
      Math.abs(cents(fLow * 2, highOnsetFreqHint)) <= 220 &&
      ev2.h2Rel >= 0.15 &&
      ev2.h4Rel >= ev2.h2Rel * 0.14 &&
      ev2.nonMultRatio < 0.62;
    const weakOddMouthProfile =
      ev2.h4Rel >= ev2.h2Rel * 0.25 && ev2.f0Rel < 0.13 && ev2.nonMultRatio < 0.035 && ev2.h3Rel < 0.06;
    const otherEmptyOdds =
      (ev2.f0Snr < 4.5 && ev2.h3Snr < 4.5 && ev2.nonMultRatio < 0.03) ||
      (ev2.interStrongCount >= 1 && ev2.nonMultRatio < 0.20 && (ev2.f0Snr < 6.0 || ev2.f0Rel < 0.08)) ||
      ev2.octaveStringDominant ||
      ev2.risingOctaveOverDecay ||
      hintMatch2;
    const emptyOdds =
      fLow * 2 <= maxF &&
      ev2.h2Snr >= 5.0 &&
      (otherEmptyOdds || weakOddMouthProfile);
    if (emptyOdds) {
      const hiPeak = findLocalPeakNear(nsdf, chosenTau / 2, minTau, maxTau, 0.05, sc.localPkA);
      // P1-3 (rev4.0): no toque na boca (L/3) com h3 ausente mas f0 presente e NSDF no grave claramente maior que na oitava, não subir!
      const mouthSingleStringHold =
        !otherEmptyOdds &&
        weakOddMouthProfile &&
        ev2.f0Snr >= 6.0 &&
        ev2.f0Rel >= 0.03 &&
        (hiPeak.tau < minTau || hiPeak.val < chosenVal - 0.012);
      if (!mouthSingleStringHold) {
        if (hiPeak.tau >= minTau && isTrueLocalPeakAt(nsdf, hiPeak.tau, minTau, maxTau, calcMaxTau) && hiPeak.val >= Math.max(0.24, chosenVal * 0.45)) {
          chosenTau = hiPeak.tau;
          chosenVal = hiPeak.val;
          improved = true;
          continue;
        } else {
          const pk1 = peakInfoNear(spec, fLow * 2, Math.min(fLow * 0.4, 20), sc.pkA);
          if (pk1.matched && pk1.mag >= spec.maxBandMag * (hintMatch2 ? 0.10 : 0.22)) {
            phantomResolvedFreq = pk1.freq;
            break;
          }
        }
      }
    }

    // 2d. Prima aguda genérica não-inteira sobre bordão forte após onset espectral
    if (fLowIsPrevString && highOnsetFreqHint >= fLow * 1.75 && highOnsetFreqHint <= maxF * 1.15) {
      const loBin = Math.max(2, Math.floor((highOnsetFreqHint * 0.78) / spec.df));
      const hiBin = Math.min(spec.half - 2, Math.ceil(Math.min(maxF, highOnsetFreqHint * 1.28) / spec.df));
      let bestCandF = 0;
      let bestCandScore = 0;
      const specNoise = Math.max(spec.noiseFloor, 1e-9);
      for (let b = loBin; b <= hiBin; b++) {
        if (spec.mag[b] >= spec.mag[b - 1] && spec.mag[b] >= spec.mag[b + 1]) {
          const snrB = spec.mag[b] / specNoise;
          if (snrB < 5.0 || spec.mag[b] < spec.maxBandMag * 0.06) continue;
          const pkC = peakInfoNear(spec, b * spec.df, spec.df * 2, sc.pkB);
          if (!pkC.matched || pkC.freq < fLow * 1.72 || pkC.freq > maxF) continue;
          const heC = harmonicEnergyOf(spec, pkC.freq, 4, sc.heA, sc.pkA);
          if (heC.strongCount >= 2 && heC.f0Snr >= 5.0) {
            const scVal = heC.energy * (heC.f0Snr >= 8.0 ? 1.2 : 1.0);
            if (scVal > bestCandScore) {
              bestCandScore = scVal;
              bestCandF = pkC.freq;
            }
          }
        }
      }
      if (bestCandF > 0 && bestCandF * 0.5 >= fLow * 1.72) {
        const pkHalf = peakInfoNear(spec, bestCandF * 0.5, Math.min(bestCandF * 0.1, 18), sc.pkB);
        if (pkHalf.matched && pkHalf.mag / specNoise >= 6.0 && pkHalf.mag >= spec.maxBandMag * 0.06) {
          const heHalf = harmonicEnergyOf(spec, pkHalf.freq, 4, sc.heA, sc.pkA);
          if (heHalf.strongCount >= 2 && heHalf.energy >= bestCandScore * 0.75) {
            bestCandF = pkHalf.freq;
          }
        }
      }
      if (bestCandF > 0) {
        phantomResolvedFreq = bestCandF;
        break;
      }
    }

    // Caso 3: Fundamental virtual de duas cordas!
    // P0-1 (rev3.5) CORRIGIDO: protege E2 de nylon com mic 150 Hz + SNR 12 dB / volume baixo contra falso SPEC (+1 oitava):
    // se MPM e YIN concordam fortemente em fLow (chosenVal >= 0.84 && cmndf[chosenTau] < 0.14) e NSDF colapsa em tau/bestMult (< 0.45),
    // trata-se de corda única real com harmônicos ímpares (cancelamento cos(3π) = -1), jamais fantasma!
    const f0Absent = ev2.f0Snr < 5.5 || ev2.f0Rel < 0.045;
    const yinAtChosen = cmndf[chosenTau];
    let fifthNsdfSupports = yinAtChosen >= 0.14;
    if (!fifthNsdfSupports && chosenTau * 0.5 >= minTau) {
      const pk2Check = findLocalPeakNear(nsdf, chosenTau * 0.5, minTau, maxTau, 0.04, sc.localPkB);
      if (pk2Check.tau >= minTau && pk2Check.val >= chosenVal * 0.55) {
        fifthNsdfSupports = true;
      }
    }
    const fifthPhantom23 =
      f0Absent &&
      fifthNsdfSupports &&
      ev2.h2Snr >= 5.0 &&
      ev2.h3Snr >= 5.0 &&
      ev2.h6Snr >= 4.5 &&
      ev2.h5Snr < 3.8 &&
      ev2.h5Rel < Math.max(0.03, ev2.h6Rel * 0.28) &&
      (ev2.h4Rel >= 0.14 || ev2.h6Rel >= 0.10);
    const missingF0AndH2 = ev2.f0Snr < 4.5 && ev2.h2Snr < 4.5 && ev2.h3Snr >= 4.5;
    const twoStringPhantom =
      f0Absent &&
      (ev2.interStrongCount >= 1 ||
        fifthPhantom23 ||
        missingF0AndH2 ||
        (ev2.h3Snr < 4.0 && ev2.h5Snr >= 4.5 && ev2.h2Snr >= 4.5));

    if (twoStringPhantom) {
      let bestMult = 0;
      let bestEnergy = 0;
      let bestPeakTau = -1;
      let bestPeakVal = -Infinity;
      for (let pi = 0; pi < PHANTOM_MULTS.length; pi++) {
        const mult = PHANTOM_MULTS[pi];
        const fCand = fLow * mult;
        if (fCand < minF || fCand > maxF) continue;
        const candTau = sr / fCand;
        if (candTau < minTau || candTau > maxTau) continue;
        const he = harmonicEnergyOf(spec, fCand, 5, sc.heA, sc.pkA);
        if (he.strongCount < 1) continue;
        const score = he.energy * (he.f0Snr >= 5.0 ? 1.25 : 0.85);
        if (score > bestEnergy) {
          bestEnergy = score;
          bestMult = mult;
          const lp = findLocalPeakNear(nsdf, candTau, minTau, maxTau, 0.04, sc.localPkA);
          bestPeakTau = lp.tau;
          bestPeakVal = lp.val;
        }
      }

      if (bestMult > 0 && bestEnergy > 0) {
        if (bestPeakTau >= minTau && isTrueLocalPeakAt(nsdf, bestPeakTau, minTau, maxTau, calcMaxTau) && bestPeakVal >= 0.35) {
          chosenTau = bestPeakTau;
          chosenVal = bestPeakVal;
          improved = true;
          continue;
        } else {
          // P0-1 (rev3.5) + P1-4 (rev4.0): proíbe fallback SPEC quando MPM + YIN confirmam forte periodicidade em fLow
          // numa corda única real (que SEMPRE tem f0 ou h2); quando ambos f0 e h2 estão ausentes (3f+4f como B3+E4),
          // jamais inventa fundamental fantasma (E2)!
          const strongSingleStringLock =
            !missingF0AndH2 && chosenVal >= 0.84 && yinAtChosen < 0.14 && bestPeakVal < 0.45;
          if (!strongSingleStringLock) {
            const fCand = fLow * bestMult;
            const pk1 = peakInfoNear(spec, fCand, Math.min(fCand * 0.2, 18), sc.pkA);
            const pk2 = peakInfoNear(spec, fCand * 2, Math.min(fCand * 0.25, 22), sc.pkB);
            if (pk1.matched && pk1.mag >= spec.maxBandMag * 0.08) {
              phantomResolvedFreq = pk1.freq;
              break;
            } else if (pk2.matched && pk2.mag >= spec.maxBandMag * 0.1) {
              phantomResolvedFreq = pk2.freq / 2;
              break;
            }
          }
        }
      }
      // Se 3f+4f sem f0 nem h2 não resolveu para nenhuma corda aguda, melhor silêncio do que inventar E2!
      if (missingF0AndH2 && !phantomResolvedFreq) {
        return null;
      }
    }

    // Caso 2e (P0-3 rev3.5): Novo bordão grave entrando sob prima forte (G3->E2, B3->A2, E4->D3)
    if (lowOnsetPrevFreq > 0 && Math.abs(cents(fLow, lowOnsetPrevFreq)) <= 65) {
      const bassF = resolveNewBassUnderTreble(spec, minF, lowOnsetPrevFreq, sc);
      if (bassF > 0) {
        phantomResolvedFreq = bassF;
        break;
      }
    }

    // Caso 4: Suboitava pura (sem energia real nos não-múltiplos)
    // Também rejeita suboitava fantasma de sinal ACIMA de maxF (ex.: hum 180 Hz virando 90 Hz no Baixo!)
    if (fLow * 2 > maxF && ev2.f0Snr < 4.0 && ev2.h3Snr < 4.0 && ev2.nonMultRatio < 0.015 && ev2.strongNonMultCount === 0) {
      return null;
    }
    for (let mi = 0; mi < SUB_MULTS_23.length; mi++) {
      const m = SUB_MULTS_23[mi];
      const targetTau = chosenTau / m;
      if (targetTau < minTau + 1) continue;
      const fHigh = sr / targetTau;
      if (fHigh > maxF) continue;

      const hiPeak = findLocalPeakNear(nsdf, targetTau, minTau, maxTau, 0.04, sc.localPkA);
      if (hiPeak.tau < minTau || !isTrueLocalPeakAt(nsdf, hiPeak.tau, minTau, maxTau, calcMaxTau)) continue;

      const ev = m === 2 ? ev2 : analyzeSubharmonicEvidence(spec, fLow, m, x, n, sr, clipped, sc.evOtherOut, sc.pkA);
      const noRealSubharmonic =
        hiPeak.val >= chosenVal - 0.05 &&
        ev.nonMultRatio < 0.006 &&
        ev.strongNonMultCount === 0 &&
        ev.f0Snr < 4.0 &&
        ev.maxNonMultSnr < 4.5;

      const phantomThird =
        m === 3 &&
        hiPeak.val >= Math.max(minClarity, chosenVal * 0.72) &&
        ev.f0Snr < 4.0 &&
        ev.h2Snr < 4.0;

      if (noRealSubharmonic || phantomThird) {
        chosenTau = hiPeak.tau;
        chosenVal = hiPeak.val;
        improved = true;
        break;
      }
    }
  }

  // 9. Validação final de coerência com YIN (CMNDF) + fusão multi-estimador (MPM + YIN + Espectro)
  const yinVal = cmndf[chosenTau];
  const adaptiveYinLimit = chosenVal >= 0.70 ? 0.45 : (spectralTonality >= 12 ? 0.62 : 0.35);
  if (!phantomResolvedFreq && yinVal > adaptiveYinLimit && chosenVal < 0.68) return null;

  // 10. Interpolação parabólica no pico escolhido da NSDF + fusão com vale parabólico YIN quando concordam
  const refined = parabolicPeak(nsdf, chosenTau, calcMaxTau, sc.paraOut);
  const refinedVal = refined.val;
  const fMpmFinal = sr / refined.tau;
  let freq = phantomResolvedFreq ?? fMpmFinal;
  let method = phantomResolvedFreq ? 'SPEC' : 'MPM';

  let fYinLocal = null;
  if (!phantomResolvedFreq) {
    const yinRefAtChosen = parabolicValley(cmndf, chosenTau, calcMaxTau, sc.paraOut);
    const fY = sr / yinRefAtChosen.tau;
    if (Number.isFinite(fY) && Math.abs(cents(fY, fMpmFinal)) <= 6 && yinVal < 0.16 && refinedVal >= 0.86) {
      fYinLocal = fY;
      const wM = Math.max(0.2, refinedVal);
      const wY = Math.max(0.1, (1 - yinVal) * 0.45);
      freq = (wM * fMpmFinal + wY * fY) / (wM + wY);
      method = 'MPM+YIN';
    } else if (Number.isFinite(fY) && Math.abs(cents(fY, fMpmFinal)) <= 18 && yinVal < 0.35) {
      fYinLocal = fY;
      method = 'MPM+YIN';
    }
  }

  if (!Number.isFinite(freq) || freq < minF || freq > maxF) return null;

  const clarity = phantomResolvedFreq
    ? Math.max(minClarity, Math.min(0.95, globalVal * 0.85))
    : Math.max(0, Math.min(1, refinedVal));
  if (clarity < minClarity) return null;

  // Confirma presença espectral real de ao menos um harmônico + filtro anti-squeak (P1-3)
  const noise = Math.max(spec.noiseFloor, 1e-9);
  let bestHarmSnr = 0;
  let hasDominantPeak = false;
  let hasH1Peak = false;
  let h2SnrCheck = 0;
  let h3SnrCheck = 0;
  let harmStrongCount = 0;
  for (let h = 1; h <= 4; h++) {
    const pk = peakInfoNear(spec, freq * h, Math.min(freq * 0.3, 20), sc.pkA);
    const snr = pk.matched ? pk.mag / noise : 0;
    if (h === 1) {
      sc.pkH1.mag = pk.mag; sc.pkH1.freq = pk.freq; sc.pkH1.bin = pk.bin; sc.pkH1.matched = pk.matched;
      hasH1Peak = pk.matched;
    }
    if (h === 2) h2SnrCheck = snr;
    if (h === 3) h3SnrCheck = snr;
    if (snr >= 4.2) harmStrongCount++;
    if (snr > bestHarmSnr) {
      bestHarmSnr = snr;
      sc.pkDom.mag = pk.mag; sc.pkDom.freq = pk.freq; sc.pkDom.bin = pk.bin; sc.pkDom.matched = pk.matched;
      hasDominantPeak = pk.matched;
    }
  }
  if (bestHarmSnr < 4.5) return null;

  // Filtro anti-squeak estendido para > 130 Hz com h1Peak
  const isolatedNoHarmonics = h2SnrCheck < 3.8 && h3SnrCheck < 3.8 && harmStrongCount <= 1;
  if (freq > 130 && isolatedNoHarmonics && clarity < 0.92) {
    if (bestHarmSnr >= 7.5 && (clarity < 0.80 || yinVal > 0.22)) {
      return null;
    }
    const chkPk = hasH1Peak ? sc.pkH1 : hasDominantPeak ? sc.pkDom : null;
    if (!chkPk || !chkPk.matched || chkPk.bin < 4 || chkPk.bin + 4 > spec.half) return null;
    const center = spec.mag[chkPk.bin];
    const side =
      0.25 *
      (spec.mag[chkPk.bin - 3] +
        spec.mag[chkPk.bin - 4] +
        spec.mag[chkPk.bin + 3] +
        spec.mag[chkPk.bin + 4]);
    const minShoulderRatio = clarity < 0.86 ? 12.0 : 7.5;
    if (side > 1e-12 && center / side < minShoulderRatio) {
      return null;
    }
  }

  // Batidas no tampo com 2 modos acoplados (ex.: 98 Hz + 194 Hz, τ=42..62 ms, sem h3/h4 e decaimento rápido — P2-10 rev3.5)
  if (
    checkAttack &&
    freq < 145 &&
    h3SnrCheck < 3.8 &&
    harmStrongCount <= 2 &&
    qMaxEarly > 0 &&
    qRms3 < qMaxEarly * 0.36 &&
    qRms2 < qMaxEarly * 0.68
  ) {
    return null;
  }

  // Refinamento espectral 2x zero-padded (graves < 105 Hz, janelas curtas < 6144, clipping G3 ou par oitavado da Viola!)
  const needZeroPad = (freq < 105 || n < 6144 || clipped || octavePairBaseFreq > 0) && n >= 2048;
  const refineSpec = needZeroPad ? computeSpectrum(x, n, sr, sc, minF, maxF, true) : spec;
  let freqRefined = refineFreqInharmonic(refineSpec, freq, clarity, clipped, n, sc);

  // P0-3 (rev3.5): quando afinando a Corda fina de um par oitavado da Viola Caipira, separa do 2º harmônico do bordão!
  if (octavePairBaseFreq > 0 && octavePairOctFreq > 0) {
    freqRefined = resolveOctavePairFineString(refineSpec, freqRefined, octavePairBaseFreq, octavePairOctFreq, sc);
  }

  const specAdjusted = Math.abs(cents(freqRefined, freq)) > 0.15;
  if (specAdjusted) {
    freq = freqRefined;
    if (method === 'MPM') method = 'MPM+SPEC';
    else if (method === 'MPM+YIN') method = 'MPM+YIN+SPEC';
  }

  // Cálculo de confiança multi-estimador (0..1)
  const yinScore = Math.max(0, Math.min(1, 1 - yinVal));
  const specScore = Math.max(0, Math.min(1, (Math.log10(Math.max(1, bestHarmSnr)) - 0.5) / 1.5));
  const yinAgreeCents =
    yinFreqRaw !== null ? Math.abs(cents(freq, yinFreqRaw)) : fYinLocal !== null ? Math.abs(cents(freq, fYinLocal)) : 100;
  const agreeScore =
    yinAgreeCents <= 10 ? 1.0 : yinAgreeCents <= 30 ? 0.75 : yinAgreeCents <= 60 ? 0.45 : 0.2;
  const confidence = Math.max(
    0,
    Math.min(1, 0.40 * clarity + 0.25 * yinScore + 0.20 * specScore + 0.15 * agreeScore)
  );

  if (reuseResult) {
    const est = sc.detEstimators;
    est.mpmFreq = fMpmFinal;
    est.yinFreq = yinFreqRaw ?? fYinLocal;
    est.specFreq = specAdjusted ? freqRefined : (phantomResolvedFreq ?? null);
    est.method = method;

    const r = sc.detResult;
    r.freq = freq;
    r.clarity = clarity;
    r.confidence = confidence;
    r.rms = rms;
    r.db = rmsToDb(rms);
    r.gainApplied = gainApplied;
    r.clipped = clipped;
    r.yin = yinVal;
    r.tonality = bestHarmSnr;
    r.harmStrongCount = harmStrongCount;
    r.windowSize = nRaw;
    r.envelopeFlat = envelopeFlat;
    r.strictEnvelopeFlat = strictEnvelopeFlat;
    r.estimators = est;
    return r;
  }

  return {
    freq,
    clarity,
    confidence,
    rms,
    db: rmsToDb(rms),
    gainApplied,
    clipped,
    yin: yinVal,
    tonality: bestHarmSnr,
    harmStrongCount,
    windowSize: nRaw,
    envelopeFlat,
    strictEnvelopeFlat,
    estimators: {
      mpmFreq: fMpmFinal,
      yinFreq: yinFreqRaw ?? fYinLocal,
      specFreq: specAdjusted ? freqRefined : (phantomResolvedFreq ?? null),
      method,
    },
  };
}

// ---------- Rastreador stateful: modo cordas / cromático, ruído robusto, fluxo espectral, histerese e hold ----------
export class PitchTracker {
  constructor(options = {}) {
    this.a4 = options.a4 ?? 440;
    this.mode = options.mode === 'chromatic' ? 'chromatic' : 'strings';
    this.preferFlats = Boolean(options.preferFlats);
    this.strings = options.strings ?? buildStrings(this.a4);

    this._explicitMinF = options.minF !== undefined;
    this._explicitMaxF = options.maxF !== undefined;
    const range = getFrequencyRange(this.strings, this.mode);
    this.minF = options.minF ?? range.minF;
    this.maxF = options.maxF ?? range.maxF;

    this.minRms = options.minRms ?? 0.0005;
    this.snrGate = options.snrGate ?? 1.8;
    this.minClarity = options.minClarity ?? 0.48;

    this.medianSize = options.medianSize ?? 5;
    this.holdMs = options.holdMs ?? 1200;
    this.attackHoldMs = options.attackHoldMs ?? 55;
    this.switchConfirmFrames = options.switchConfirmFrames ?? 2;
    this.octaveSwitchConfirmFrames = options.octaveSwitchConfirmFrames ?? 3;
    this.stringHysteresisCents = options.stringHysteresisCents ?? 28;
    this.chromaticHysteresisCents = options.chromaticHysteresisCents ?? 18;

    this.lockedString = null;
    this.lockedOctavePref = 'auto';
    this.reuseResult = Boolean(options.reuseResult);

    // Buffers pré-alocados para estimador robusto de piso de ruído (P0-3) e fluxo espectral pré-AGC (P0-2)
    this.noiseRing = new Float64Array(20);
    this.noiseSortScratch = new Float64Array(20);
    this.prevFluxBands = new Float64Array(16);
    this.curFluxBands = new Float64Array(16);

    // Calibração de ambiente (v4.0): piso calibrado + picos estacionários da sala (50/60/100/120/150/180 Hz, ventilador)
    this.calibratedNoiseFloor = 0;
    this.calibratedHumFreqs = new Float64Array(8);
    this.calibratedHumCount = 0;

    // Estado de rastreamento de rampa de tarraxa, hum estacionário, cauda e entrada anti-falso-positivo (P2-10)
    this.adaptiveWindow = options.adaptiveWindow ?? true;
    this.lastWindowSize = RECOMMENDED_BUFFER_SIZE;
    this.rawRing = new Float64Array(5);
    this.rawRingLen = 0;
    this.lastRampStepSign = 0;
    this.reversalTimes = new Float64Array(4);
    this.reversalCount = 0;
    this.humRmsRing = new Float64Array(14);
    this.humFreqRing = new Float64Array(14);
    this.humRingLen = 0;
    this.humRingPos = 0;
    this.mainsNoteProtected = false;
    this._wasInMainsBand = false;
    this.notePeakRms = 0;
    this.entryCandFreq = 0;
    this.entryCandMs = -Infinity;

    // Structs pré-alocadas (zero alocação de objetos internos no laço de áudio — v4.0)
    this._rawOut = { rms: 0, peak: 0, clipped: false, allZero: true };
    this._fluxOut = { onset: false, highFreqHint: 0, lowFreqHint: 0 };
    this._matchOut = { index: 0, targetFreq: 0, isOctave: false, noteName: '', noteOct: 0, midi: 0, distCents: 0 };
    this._detectOpts = {
      minF: this.minF,
      maxF: this.maxF,
      minRms: this.minRms,
      noiseFloor: 0,
      snrGate: this.snrGate,
      minClarity: this.minClarity,
      checkAttack: true,
      fluxBandsOut: this.curFluxBands,
      prevTrackedFreq: 0,
      highOnsetFreqHint: 0,
      lowOnsetPrevFreq: 0,
      octavePairBaseFreq: 0,
      octavePairOctFreq: 0,
      reuseResult: true,
    };
    const histCap = Math.max(16, this.medianSize * 2);
    this._freqHistBuf = [];
    for (let i = 0; i < histCap; i++) {
      this._freqHistBuf.push({ freq: 0, clarity: 0, confidence: 0, weight: 0, tMs: 0 });
    }
    this._freqHistLen = 0;
    this._pendingBuf = [];
    for (let i = 0; i < 8; i++) {
      this._pendingBuf.push({ freq: 0, clarity: 0, confidence: 0, weight: 0, tMs: 0 });
    }
    this._pendingLen = 0;
    this._noteOut = { name: '', letter: '', accidental: '', octave: 0, midi: 0, freq: 0, cents: 0, hzDiff: 0 };
    this._lastValidNote = { name: '', letter: '', accidental: '', octave: 0, midi: 0, freq: 0, cents: 0, hzDiff: 0 };
    this._estOut = { mpmFreq: 0, yinFreq: null, specFreq: null, method: '' };
    this._lastValidEst = { mpmFreq: 0, yinFreq: null, specFreq: null, method: '' };
    this._resultOut = this._makeEmptyResultStruct();
    this._lastValidObj = this._makeEmptyResultStruct();

    this.reset();
  }

  _makeEmptyResultStruct() {
    // Inicializa campos numéricos com double (0.0) para que V8/JSC usem slots double unboxed (zero HeapNumber no laço!)
    return {
      status: 'idle',
      mode: this.mode,
      freq: 0.0,
      rawFreq: 0.0,
      targetFreq: 0.0,
      hzDiff: 0.0,
      clarity: 0.0,
      confidence: 0.0,
      yin: 1.0,
      windowSize: RECOMMENDED_BUFFER_SIZE,
      estimators: null,
      isRamp: false,
      isOctaveTarget: false,
      rms: 0.0,
      db: -120.0,
      noiseFloor: 0.0,
      noiseDb: -120.0,
      levelNorm: 0.0,
      gateNorm: 0.0,
      gainApplied: 1.0,
      clipped: false,
      stringIndex: null,
      string: null,
      note: null,
      cents: 0.0,
      holding: false,
      holdProgress: 0.0,
      silentMs: 0.0,
      lowSignalMs: 0.0,
      stableCount: 0,
    };
  }

  applyCalibration(cal) {
    if (!cal || typeof cal !== 'object') return;
    if (Number.isFinite(cal.noiseFloor) && cal.noiseFloor > 0) {
      this.calibratedNoiseFloor = cal.noiseFloor;
      this.noiseFloor = Math.max(this.noiseFloor, cal.noiseFloor);
      this.noiseRing.fill(cal.noiseFloor);
      this.noiseRingLen = this.noiseRing.length;
      this.noiseRingPos = 0;
    }
    this.calibratedHumCount = 0;
    if (Array.isArray(cal.humFreqs)) {
      const lim = Math.min(this.calibratedHumFreqs.length, cal.humFreqs.length);
      for (let i = 0; i < lim; i++) {
        const f = Number(cal.humFreqs[i]);
        if (Number.isFinite(f) && f >= 35 && f <= 400) {
          this.calibratedHumFreqs[this.calibratedHumCount++] = f;
        }
      }
    }
  }

  clearCalibration() {
    this.calibratedNoiseFloor = 0;
    this.calibratedHumCount = 0;
    this.calibratedHumFreqs.fill(0);
  }

  _syncFrequencyRange() {
    const range = getFrequencyRange(this.strings, this.mode);
    if (!this._explicitMinF) this.minF = range.minF;
    if (!this._explicitMaxF) this.maxF = range.maxF;
  }

  setMode(mode) {
    const nextMode = mode === 'chromatic' ? 'chromatic' : 'strings';
    if (this.mode === nextMode) return;
    this.mode = nextMode;
    if (this.mode === 'chromatic') {
      this.lockedString = null;
    }
    this._syncFrequencyRange();
    this._clearTrackingState();
  }

  setPreferFlats(preferFlats) {
    this.preferFlats = Boolean(preferFlats);
    if (this.lastValid && this.mode === 'chromatic') {
      const note = freqToChromaticNote(this.lastValid.freq, this.a4, { preferFlats: this.preferFlats });
      this.lastValid = { ...this.lastValid, note };
    }
  }

  setStrings(strings, { preferFlats = false } = {}) {
    if (Array.isArray(strings) && strings.length > 0) {
      this.strings = strings;
    }
    this.preferFlats = Boolean(preferFlats);
    if (this.lockedString !== null && this.lockedString >= this.strings.length) {
      this.lockedString = null;
    }
    this._syncFrequencyRange();
    this._clearTrackingState();
  }

  setReferenceA4(a4) {
    const ratio = Number.isFinite(a4) && this.a4 > 0 ? a4 / this.a4 : 1;
    this.a4 = a4;
    // Recalcula frequências (incluindo octaveF de pares oitavados da Viola Caipira) preservando a afinação atual
    this.strings = this.strings.map((s) => {
      const next = {
        ...s,
        f: Number.isFinite(s.midi) ? a4 * Math.pow(2, (s.midi - 69) / 12) : s.f * ratio,
      };
      if (Number.isFinite(s.octaveMidi)) {
        next.octaveF = a4 * Math.pow(2, (s.octaveMidi - 69) / 12);
      } else if (Number.isFinite(s.octaveF)) {
        next.octaveF = s.octaveF * ratio;
      }
      return next;
    });
    this._syncFrequencyRange();
    if (this.lastValid) {
      if (this.mode === 'chromatic') {
        const note = freqToChromaticNote(this.lastValid.freq, this.a4, { preferFlats: this.preferFlats });
        this.lastValid = {
          ...this.lastValid,
          note,
          targetFreq: note.freq,
          cents: note.cents,
          hzDiff: note.hzDiff,
        };
      } else if (this.lastValid.stringIndex !== null && this.strings[this.lastValid.stringIndex]) {
        const s = this.strings[this.lastValid.stringIndex];
        const useOct = Boolean(this.lastValid.isOctaveTarget && Number.isFinite(s.octaveF));
        const tf = useOct ? s.octaveF : s.f;
        this.lastValid = {
          ...this.lastValid,
          string: s,
          targetFreq: tf,
          cents: cents(this.lastValid.freq, tf),
          hzDiff: this.lastValid.freq - tf,
        };
      }
    }
  }

  setSensitivity({ snrGate, minRms, minClarity } = {}) {
    if (Number.isFinite(snrGate)) this.snrGate = snrGate;
    if (Number.isFinite(minRms)) this.minRms = minRms;
    if (Number.isFinite(minClarity)) this.minClarity = minClarity;
  }

  _clearTrackingState() {
    this.currentString = this.mode === 'strings' ? this.lockedString : null;
    this.currentIsOctave = false;
    this.currentMidi = null;
    this.pendingTarget = null;
    this.pendingIsOctave = false;
    this.pendingCount = 0;
    this._pendingLen = 0;
    this._freqHistLen = 0;
    this.lastValid = null;
    this.lastValidMs = -Infinity;
    this.hasPrevFlux = false;
    this.prevFluxBands.fill(0);
    this.highOnsetFreqHint = 0;
    this.highOnsetBaseFreq = 0;
    this.highOnsetUntilMs = -Infinity;
    this.lowOnsetBaseFreq = 0;
    this.lowOnsetUntilMs = -Infinity;
    this.rawRingLen = 0;
    this.lastRampStepSign = 0;
    this.reversalCount = 0;
    this.isRamp = false;
    this.notePeakRms = 0;
    this.entryCandFreq = 0;
    this.entryCandMs = -Infinity;
  }

  reset() {
    this.noiseFloor = this.calibratedNoiseFloor > 0 ? this.calibratedNoiseFloor : 0;
    this.noiseSamples = 0;
    this.noiseRingLen = this.calibratedNoiseFloor > 0 ? this.noiseRing.length : 0;
    this.noiseRingPos = 0;
    this.noiseRing.fill(this.calibratedNoiseFloor > 0 ? this.calibratedNoiseFloor : 0);

    this.prevRms = 0;
    this.attackUntilMs = 0;
    this.lastAttackMs = -Infinity;
    this.humSteadyFrames = 0;
    this.humRingLen = 0;
    this.humRingPos = 0;
    this.humRmsRing.fill(0);
    this.humFreqRing.fill(0);
    this.mainsNoteProtected = false;
    this._wasInMainsBand = false;

    this._clearTrackingState();

    this.silentStartMs = null;
    this.lowSignalStartMs = null;
  }

  resetNoiseFloor() {
    this.clearCalibration();
    this.noiseFloor = 0;
    this.noiseSamples = 0;
    this.noiseRingLen = 0;
    this.noiseRingPos = 0;
    this.noiseRing.fill(0);
  }

  // P1-2 CORRIGIDO + P0-3 (rev3.0): limpa lastValid/lastValidMs e aceita octavePref ('auto' | 'base' | 'octave')
  setLockedString(index, octavePref = 'auto') {
    this.lockedString =
      this.mode === 'strings' && index !== null && index !== undefined && index >= 0 && index < this.strings.length
        ? index
        : null;
    this.lockedOctavePref =
      this.lockedString !== null && (octavePref === 'base' || octavePref === 'octave')
        ? octavePref
        : 'auto';
    this._freqHistLen = 0;
    this.pendingTarget = null;
    this.pendingCount = 0;
    this._pendingLen = 0;
    this.lastValid = null;
    this.lastValidMs = -Infinity;
    this.rawRingLen = 0;
    this.isRamp = false;
    this.notePeakRms = 0;
    this.entryCandFreq = 0;
    this.entryCandMs = -Infinity;
    if (this.lockedString !== null) {
      this.currentString = this.lockedString;
      this.currentIsOctave = this.lockedOctavePref === 'octave';
    }
  }

  // P0-3 CORRIGIDO: estimador robusto baseado em percentil 20 / mínimo de janela deslizante
  // Imune ao transiente de toque na tela ao clicar em "Começar" (0..250 ms).
  _updateNoiseFloor(rms, hasPitch) {
    if (rms <= 1e-6) return;

    if (!hasPitch) {
      // Se um pico súbito alto entra quando já conhecemos um piso calmo, não deixa poluir fortemente o anel
      const valueToStore =
        this.noiseRingLen >= 4 && this.noiseFloor > 0 && rms > this.noiseFloor * 4.0
          ? this.noiseFloor * 1.4
          : rms;

      this.noiseRing[this.noiseRingPos] = valueToStore;
      this.noiseRingPos = (this.noiseRingPos + 1) % this.noiseRing.length;
      if (this.noiseRingLen < this.noiseRing.length) this.noiseRingLen++;
      this.noiseSamples++;

      const n = this.noiseRingLen;
      for (let i = 0; i < n; i++) this.noiseSortScratch[i] = this.noiseRing[i];
      sortPrefixInPlace(this.noiseSortScratch, n);

      const minV = this.noiseSortScratch[0];
      const maxV = this.noiseSortScratch[n - 1];
      if (n < 6 || maxV > minV * 3.0) {
        this.noiseFloor = minV;
      } else {
        const p20Idx = Math.min(n - 1, Math.floor(n * 0.2));
        const targetFloor = this.noiseSortScratch[p20Idx];
        if (this.noiseFloor <= 0 || targetFloor < this.noiseFloor) {
          this.noiseFloor = targetFloor;
        } else {
          this.noiseFloor = this.noiseFloor * 0.75 + targetFloor * 0.25;
        }
      }
      if (this.calibratedNoiseFloor > 0) {
        this.noiseFloor = Math.max(this.noiseFloor, this.calibratedNoiseFloor * 0.85);
      }
    } else if (this.noiseFloor > 0 && rms < this.noiseFloor) {
      const nextFloor = this.noiseFloor * 0.7 + rms * 0.3;
      this.noiseFloor = this.calibratedNoiseFloor > 0 ? Math.max(nextFloor, this.calibratedNoiseFloor * 0.85) : nextFloor;
    }
  }

  _effectiveNoiseFloor(curRms) {
    if (this.noiseRingLen < 3) return this.calibratedNoiseFloor;
    if (this.noiseRingLen < 8 && this.calibratedNoiseFloor <= 0) {
      let minV = Infinity;
      let maxV = 0;
      for (let i = 0; i < this.noiseRingLen; i++) {
        const v = this.noiseRing[i];
        if (v < minV) minV = v;
        if (v > maxV) maxV = v;
      }
      if (maxV > minV * 2.2) {
        return Math.min(minV, curRms * 0.45);
      }
    }
    return this.noiseFloor;
  }

  _measureRaw(buf) {
    const out = this._rawOut;
    const n = buf ? buf.length : 0;
    if (!n) {
      out.rms = 0; out.peak = 0; out.clipped = false; out.allZero = true;
      return out;
    }
    let mean = 0;
    for (let i = 0; i < n; i++) mean += buf[i];
    mean /= n;
    let sumSq = 0;
    let peak = 0;
    let maxPosRaw = -Infinity;
    let minNegRaw = Infinity;
    let hardClipCount = 0;
    for (let i = 0; i < n; i++) {
      const rawV = buf[i];
      const rawAbs = Math.abs(rawV);
      if (rawAbs >= 0.97) hardClipCount++;
      if (rawV > maxPosRaw) maxPosRaw = rawV;
      if (rawV < minNegRaw) minNegRaw = rawV;
      const v = rawV - mean;
      sumSq += v * v;
      const av = Math.abs(v);
      if (av > peak) peak = av;
    }
    const rms = Math.sqrt(sumSq / n);
    out.rms = rms;
    out.peak = peak;
    out.clipped = detectClipping(buf, n, mean, rms, maxPosRaw, minNegRaw, hardClipCount);
    out.allZero = peak < 1e-7;
    return out;
  }

  // P0-2 / P0-3 (rev3.5): fluxo espectral pré-AGC identifica tanto novas primas agudas (highFreqHint)
  // quanto novos bordões graves entrando sob uma prima forte (lowFreqHint)! Zero-alloc via this._fluxOut.
  _computeSpectralFluxOnset(curBaseFreq = 0) {
    const out = this._fluxOut;
    if (!this.hasPrevFlux) {
      this.prevFluxBands.set(this.curFluxBands);
      this.hasPrevFlux = true;
      out.onset = false;
      out.highFreqHint = 0;
      out.lowFreqHint = 0;
      return out;
    }
    const loF = Math.max(40, this.minF);
    const hiF = Math.max(loF * 2, Math.min(2000, this.maxF * 2.2));
    const logLo = Math.log(loF);
    const logStep = (Math.log(hiF) - logLo) / this.curFluxBands.length;

    let posFlux = 0;
    let prevTotal = 0;
    let curTotal = 0;
    for (let k = 0; k < this.curFluxBands.length; k++) {
      curTotal += this.curFluxBands[k];
      prevTotal += this.prevFluxBands[k];
    }
    let strongNewBand = false;
    let highFreqHint = 0;
    let lowFreqHint = 0;
    let bestHighDiff = 0;
    let bestHighFreq = 0;
    let firstStrongHighDiff = 0;
    let firstStrongHighFreq = 0;
    let bestLowDiff = 0;
    let bestLowFreq = 0;
    const minBandFloor = Math.max(this.minRms * 0.75, curTotal * 0.045);
    const minHighBandFloor = Math.max(this.minRms * 1.4, curTotal * 0.020);
    const minLowBandFloor = Math.max(this.minRms * 2.4, this.noiseFloor * 2.2, curTotal * 0.022);
    const maxHintFreq = Math.min(this.maxF * 2.0, 1200);
    for (let k = 0; k < this.curFluxBands.length; k++) {
      const cur = this.curFluxBands[k];
      const prev = this.prevFluxBands[k];
      const diff = cur - prev;
      if (diff > 0) {
        posFlux += diff;
        if (cur > minBandFloor && cur > prev * 2.25) {
          strongNewBand = true;
        }
        const bandCenterF = Math.exp(logLo + (k + 0.5) * logStep);
        if (
          curBaseFreq > 0 &&
          bandCenterF >= curBaseFreq * 1.8 &&
          bandCenterF <= maxHintFreq &&
          cur > minHighBandFloor &&
          cur > prev * 2.05
        ) {
          if (diff > bestHighDiff) {
            bestHighDiff = diff;
            bestHighFreq = bandCenterF;
          }
          if (firstStrongHighFreq === 0) {
            firstStrongHighFreq = bandCenterF;
            firstStrongHighDiff = diff;
          }
        }
        // P0-3 (rev3.5): detecta salto súbito real em bandas graves abaixo da prima atual (inclui 2º harmônico do bordão!)
        if (
          curBaseFreq > 0 &&
          bandCenterF >= loF * 0.85 &&
          bandCenterF <= curBaseFreq * 0.87 &&
          cur > minLowBandFloor &&
          cur > prev * 2.25
        ) {
          if (diff > bestLowDiff) {
            bestLowDiff = diff;
            bestLowFreq = bandCenterF;
          }
        }
      }
      this.prevFluxBands[k] = prev * 0.55 + cur * 0.45;
    }
    if (bestHighDiff > 0) {
      highFreqHint = firstStrongHighDiff >= bestHighDiff * 0.38 ? firstStrongHighFreq : bestHighFreq;
    }
    if (bestLowDiff > 0) {
      lowFreqHint = bestLowFreq;
    }
    out.onset = (strongNewBand && posFlux > Math.max(this.minRms * 1.2, prevTotal * 0.16)) || highFreqHint > 0 || lowFreqHint > 0;
    out.highFreqHint = highFreqHint;
    out.lowFreqHint = lowFreqHint;
    return out;
  }

  // Escolhe janela adaptativa (4096 / 6144 / 8192) — força janela completa se bordão novo (lowOnset) ou par oitavado ativo!
  _chooseAdaptiveWindowSize(bufLen, nowMs = 0) {
    if (!this.adaptiveWindow || bufLen < 6144) return bufLen;
    if (nowMs <= this.lowOnsetUntilMs) return bufLen;
    if (this.lockedString !== null && this.lockedOctavePref === 'octave') return bufLen;
    if (this.minF >= 140) return 4096;
    // Corda conhecida não precisa arrastar 171 ms de áudio velho: janela
    // menor responde ao giro e o fallback completo entra se clareza cair.
    let knownF = this.lastValid ? this.lastValid.freq : 0;
    if (this.mode === 'strings') {
      const idx = this.lockedString !== null ? this.lockedString : this.currentString;
      const str = idx !== null && idx !== undefined ? this.strings[idx] : null;
      if (str) knownF = this.currentIsOctave && Number.isFinite(str.octaveF) ? str.octaveF : str.f;
    }
    if (knownF >= 105) return 4096;
    if (knownF >= 68) return 6144;
    if (this.lastValid && this.lastValid.freq >= 220) return 4096;
    return bufLen;
  }

  // Detecta deriva monotônica de frequência (músico girando a tarraxa — P1-4 rev3.0):
  // Exige 3 passos monotônicos consecutivos, deslocamento acumulado >= 7 cents, confiança >= 0.78
  // E ausência de reversões recentes de vibrato (< 2 reversões em 480 ms).
  _updateRampState(rawFreq, confidence = 1, nowMs = 0) {
    if (this.rawRingLen < 5) {
      this.rawRing[this.rawRingLen++] = rawFreq;
    } else {
      this.rawRing[0] = this.rawRing[1];
      this.rawRing[1] = this.rawRing[2];
      this.rawRing[2] = this.rawRing[3];
      this.rawRing[3] = this.rawRing[4];
      this.rawRing[4] = rawFreq;
    }
    const n = this.rawRingLen;
    if (n >= 2) {
      const dLast = cents(this.rawRing[n - 1], this.rawRing[n - 2]);
      if (Math.abs(dLast) >= 1.4 && Math.abs(dLast) < 60) {
        const sgn = dLast > 0 ? 1 : -1;
        if (this.lastRampStepSign !== 0 && sgn !== this.lastRampStepSign) {
          // Registra reversão de direção (assinatura de vibrato!)
          if (this.reversalCount < 4) {
            this.reversalTimes[this.reversalCount++] = nowMs;
          } else {
            this.reversalTimes[0] = this.reversalTimes[1];
            this.reversalTimes[1] = this.reversalTimes[2];
            this.reversalTimes[2] = this.reversalTimes[3];
            this.reversalTimes[3] = nowMs;
          }
        }
        this.lastRampStepSign = sgn;
      }
    }

    let recentReversals = 0;
    for (let i = 0; i < this.reversalCount; i++) {
      if (nowMs - this.reversalTimes[i] <= 480) recentReversals++;
    }
    if (recentReversals >= 3 || n < 4 || confidence < 0.62) {
      this.isRamp = false;
      return;
    }

    const d1 = cents(this.rawRing[n - 3], this.rawRing[n - 4]);
    const d2 = cents(this.rawRing[n - 2], this.rawRing[n - 3]);
    const d3 = cents(this.rawRing[n - 1], this.rawRing[n - 2]);
    const up = d1 >= 0.8 && d2 >= 0.8 && d3 >= 0.8;
    const down = d1 <= -0.8 && d2 <= -0.8 && d3 <= -0.8;
    const saneStep = Math.abs(d1) < 60 && Math.abs(d2) < 60 && Math.abs(d3) < 60;
    const totalShift = Math.abs(d1 + d2 + d3);
    this.isRamp = (up || down) && saneStep && totalShift >= 4.0;
  }

  // P0-2 (rev3.5) CORRIGIDO:
  // 1) Protege notas musicais ativas que entram na banda durante giro de tarraxa (nunca apaga proteção com lastValid ativo);
  // 2) Bloqueia hum estacionário 50/60/100/120 Hz (±0,95 Hz), 150/180 Hz (±0,85 Hz) e picos calibrados da sala;
  // 3) Bloqueia hum forte 120 Hz (RMS >= 0,025) sem ataque prévio e com envelope plano estrito desde o quadro 0.
  _isStationaryMainsHum(det, raw, prevRms, nowMs) {
    if (!det) return false;
    const f = det.freq;
    let inMainsBand =
      Math.abs(f - 50.0) <= 0.95 ||
      Math.abs(f - 60.0) <= 0.95 ||
      Math.abs(f - 100.0) <= 0.95 ||
      Math.abs(f - 120.0) <= 0.95 ||
      Math.abs(f - 150.0) <= 0.85 ||
      Math.abs(f - 180.0) <= 0.85;
    if (!inMainsBand && this.calibratedHumCount > 0) {
      for (let i = 0; i < this.calibratedHumCount; i++) {
        if (Math.abs(f - this.calibratedHumFreqs[i]) <= 0.85) {
          inMainsBand = true;
          break;
        }
      }
    }
    if (!inMainsBand) {
      this.humSteadyFrames = 0;
      this.humRingLen = 0;
      this.humRingPos = 0;
      this._wasInMainsBand = false;
      // P0-2: só limpa mainsNoteProtected quando não há nota musical ativa (mantém proteção durante giro de tarraxa!)
      if (this.lastValid === null) {
        this.mainsNoteProtected = false;
      }
      return false;
    }

    const enteredFromActiveNote = !this._wasInMainsBand && this.lastValid !== null;
    this._wasInMainsBand = true;

    const oldestIdx = this.humRingLen === this.humRmsRing.length ? this.humRingPos : 0;
    const oldestRms = this.humRingLen > 0 ? this.humRmsRing[oldestIdx] : raw.rms;
    this.humRmsRing[this.humRingPos] = raw.rms;
    this.humFreqRing[this.humRingPos] = f;
    this.humRingPos = (this.humRingPos + 1) % this.humRmsRing.length;
    if (this.humRingLen < this.humRmsRing.length) this.humRingLen++;

    let minF = Infinity;
    let maxF = -Infinity;
    for (let i = 0; i < this.humRingLen; i++) {
      const fi = this.humFreqRing[i];
      if (fi < minF) minF = fi;
      if (fi > maxF) maxF = fi;
    }
    const freqSpan = maxF - minF;
    const longWindowSteady =
      this.humRingLen >= 12 &&
      oldestRms > 1e-6 &&
      raw.rms >= oldestRms * 0.90 &&
      raw.rms <= oldestRms * 1.12 &&
      freqSpan <= 0.14;

    const sinceAttack = nowMs - this.lastAttackMs;
    if (
      (sinceAttack >= 0 && sinceAttack <= 550) ||
      enteredFromActiveNote ||
      (this.lastValid !== null && (this.isRamp || freqSpan > 0.08))
    ) {
      this.mainsNoteProtected = true;
    }

    if (this.mainsNoteProtected) {
      if (longWindowSteady && det.envelopeFlat && sinceAttack > 650 && freqSpan <= 0.06 && !this.isRamp) {
        this.mainsNoteProtected = false;
        this.humSteadyFrames++;
        return true;
      }
      this.humSteadyFrames = 0;
      return false;
    }

    // Sem ataque prévio e sem nota ativa (P0-2 rev4.0):
    // - Em 50/60 Hz (f < 70 Hz), 2048 amostras = 2,1..2,56 ciclos, então qMax/qMin oscila ~8-11%:
    //   envelopeFlat (< 1.18) rejeita hum forte 50/60 Hz já no 1º quadro sem gravar lastValid/holding.
    // - Em 100/120/150/180 Hz (f >= 70 Hz), 2048 amostras têm 5+ ciclos completos, então mantemos
    //   strictEnvelopeFlat (< 1.07) para jamais rejeitar notas musicais reais (ex.: D3 +45c = 150,7 Hz)!
    if (raw.rms >= 0.025) {
      const noRecentAttack = sinceAttack > 550 || sinceAttack < 0 || !Number.isFinite(sinceAttack);
      const flatImmediate = f < 70 ? det.envelopeFlat : det.strictEnvelopeFlat;
      if (
        (flatImmediate && this.lastValid === null && !this.isRamp && noRecentAttack) ||
        (longWindowSteady && det.envelopeFlat)
      ) {
        this.humSteadyFrames++;
        return true;
      }
      this.humSteadyFrames = 0;
      return false;
    }

    const rmsRatio = prevRms > 1e-6 ? raw.rms / prevRms : 1;
    const rmsSteady = rmsRatio >= 0.80 && rmsRatio <= 1.25;
    if (det.envelopeFlat || longWindowSteady || rmsSteady || raw.rms < 0.018) {
      this.humSteadyFrames++;
      return true;
    }
    this.humSteadyFrames = 0;
    return false;
  }

  _pushFreqHist(freq, clarity, confidence, weight, tMs, maxLen) {
    const cap = this._freqHistBuf.length;
    if (this._freqHistLen >= cap) {
      for (let i = 1; i < cap; i++) {
        const dst = this._freqHistBuf[i - 1];
        const src = this._freqHistBuf[i];
        dst.freq = src.freq; dst.clarity = src.clarity; dst.confidence = src.confidence;
        dst.weight = src.weight; dst.tMs = src.tMs;
      }
      this._freqHistLen = cap - 1;
    }
    const slot = this._freqHistBuf[this._freqHistLen++];
    slot.freq = freq;
    slot.clarity = clarity;
    slot.confidence = confidence;
    slot.weight = weight;
    slot.tMs = tMs;

    while (this._freqHistLen > maxLen) {
      for (let i = 1; i < this._freqHistLen; i++) {
        const dst = this._freqHistBuf[i - 1];
        const src = this._freqHistBuf[i];
        dst.freq = src.freq; dst.clarity = src.clarity; dst.confidence = src.confidence;
        dst.weight = src.weight; dst.tMs = src.tMs;
      }
      this._freqHistLen--;
    }
  }

  _pushPending(freq, clarity, confidence, weight, tMs) {
    if (this._pendingLen >= this._pendingBuf.length) {
      for (let i = 1; i < this._pendingBuf.length; i++) {
        const dst = this._pendingBuf[i - 1];
        const src = this._pendingBuf[i];
        dst.freq = src.freq; dst.clarity = src.clarity; dst.confidence = src.confidence;
        dst.weight = src.weight; dst.tMs = src.tMs;
      }
      this._pendingLen = this._pendingBuf.length - 1;
    }
    const slot = this._pendingBuf[this._pendingLen++];
    slot.freq = freq;
    slot.clarity = clarity;
    slot.confidence = confidence;
    slot.weight = weight;
    slot.tMs = tMs;
  }

  _adoptPendingIntoHist() {
    const start = Math.max(0, this._pendingLen - this.medianSize);
    this._freqHistLen = 0;
    for (let i = start; i < this._pendingLen; i++) {
      const src = this._pendingBuf[i];
      const dst = this._freqHistBuf[this._freqHistLen++];
      dst.freq = src.freq; dst.clarity = src.clarity; dst.confidence = src.confidence;
      dst.weight = src.weight; dst.tMs = src.tMs;
    }
    this._pendingLen = 0;
  }

  _filterFreqHistFresh(nowMs) {
    let w = 0;
    for (let i = 0; i < this._freqHistLen; i++) {
      const e = this._freqHistBuf[i];
      if (e.clarity >= 0.82 && nowMs - e.tMs < 140) {
        if (w !== i) {
          const dst = this._freqHistBuf[w];
          dst.freq = e.freq; dst.clarity = e.clarity; dst.confidence = e.confidence;
          dst.weight = e.weight; dst.tMs = e.tMs;
        }
        w++;
      }
    }
    this._freqHistLen = w;
  }

  // Atalho explícito zero-alloc (v4.0): reutiliza this._resultOut sem alocar nenhum objeto no laço de áudio!
  processInto(buf, sr, nowMs = 0) {
    const prevReuse = this.reuseResult;
    this.reuseResult = true;
    const res = this.process(buf, sr, nowMs);
    this.reuseResult = prevReuse;
    return res;
  }

  process(buf, sr, nowMs = 0) {
    const raw = this._measureRaw(buf);
    const db = rmsToDb(raw.rms);
    const prevRms = this.prevRms;

    // 1. Detecta microfone mudo / travado (buffer 100% zerado)
    if (raw.allZero) {
      if (this.silentStartMs === null) this.silentStartMs = nowMs;
      const silentMs = nowMs - this.silentStartMs;
      this.prevRms = 0;
      return this._makeHoldOrIdle(nowMs, raw, db, 'no_signal', silentMs, 0);
    }
    this.silentStartMs = null;

    // 2. Detecção de transiente de ataque entre frames (salto súbito de energia)
    const refLevel = Math.max(prevRms, this.noiseFloor, this.minRms);
    const isSuddenAttack =
      prevRms > 0
        ? raw.rms > refLevel * 2.4 && raw.rms > this.minRms * 2.5
        : false;
    const isFreshPluckRms =
      prevRms > 0 &&
      raw.rms > prevRms * 1.45 &&
      raw.rms > Math.max(this.minRms * 1.8, this.noiseFloor * 1.6);

    const prevAttackMs = this.lastAttackMs;
    if (isSuddenAttack || isFreshPluckRms) {
      this.lastAttackMs = nowMs;
      this.pendingTarget = null;
      this.pendingIsOctave = false;
      this.pendingCount = 0;
      this._pendingLen = 0;
      this.rawRingLen = 0;
      this.isRamp = false;
      this.notePeakRms = Math.max(raw.rms, this.notePeakRms * 0.5);
    }
    if (isSuddenAttack && this.attackHoldMs > 0) {
      this.attackUntilMs = Math.max(this.attackUntilMs, nowMs + this.attackHoldMs);
    }
    this.prevRms = raw.rms;

    if (nowMs < this.attackUntilMs) {
      return this._makeHoldOrIdle(nowMs, raw, db, 'attack', 0, 0);
    }

    // 3. Roda o detector com janela adaptativa + suporte a Corda fina travada da Viola Caipira (P0-3 rev3.5)
    const effectiveNoise = this._effectiveNoiseFloor(raw.rms);
    const chosenWin = this._chooseAdaptiveWindowSize(buf.length, nowMs);
    const prevTrackedFreq = this.lastValid ? this.lastValid.freq : 0;
    const hintValid =
      nowMs <= this.highOnsetUntilMs &&
      this.highOnsetBaseFreq > 0 &&
      prevTrackedFreq > 0 &&
      (Math.abs(cents(prevTrackedFreq, this.highOnsetBaseFreq)) <= 65 ||
        (this.highOnsetFreqHint > 0 && Math.abs(cents(prevTrackedFreq, this.highOnsetFreqHint)) <= 120));
    const activeHint = hintValid ? this.highOnsetFreqHint : 0;
    const lowHintValid =
      nowMs <= this.lowOnsetUntilMs &&
      this.lowOnsetBaseFreq > 0 &&
      prevTrackedFreq > 0 &&
      Math.abs(cents(prevTrackedFreq, this.lowOnsetBaseFreq)) <= 65;

    let callMinF = this.minF;
    let pairBaseFreq = 0;
    let pairOctFreq = 0;
    if (this.mode === 'strings' && this.lockedString !== null && this.lockedOctavePref === 'octave') {
      const sLocked = this.strings[this.lockedString];
      if (sLocked && Number.isFinite(sLocked.octaveF)) {
        callMinF = Math.max(this.minF, sLocked.octaveF * 0.72);
        pairBaseFreq = sLocked.f;
        pairOctFreq = sLocked.octaveF;
      }
    }

    const prevWinSize = this.lastWindowSize;
    let activeBuf = chosenWin < buf.length ? buf.subarray(buf.length - chosenWin) : buf;
    const dOpts = this._detectOpts;
    dOpts.minF = callMinF;
    dOpts.maxF = this.maxF;
    dOpts.minRms = this.minRms;
    dOpts.noiseFloor = effectiveNoise;
    dOpts.snrGate = this.snrGate;
    dOpts.minClarity = this.minClarity;
    dOpts.checkAttack = true;
    dOpts.fluxBandsOut = this.curFluxBands;
    dOpts.prevTrackedFreq = hintValid ? this.highOnsetBaseFreq : 0;
    dOpts.highOnsetFreqHint = activeHint;
    dOpts.lowOnsetPrevFreq = lowHintValid ? this.lowOnsetBaseFreq : 0;
    dOpts.octavePairBaseFreq = pairBaseFreq;
    dOpts.octavePairOctFreq = pairOctFreq;
    dOpts.notchFreqs = this.calibratedHumCount > 0 ? this.calibratedHumFreqs : null;
    dOpts.notchCount = this.calibratedHumCount;
    dOpts.reuseResult = true;

    let det = detectPitch(activeBuf, sr, dOpts);

    // Fallback imediato para janela completa (8192) se a janela curta não detectou ou caiu perto de graves
    if (chosenWin < buf.length && (!det || (det.freq < 135 && !this.isRamp) || det.clarity < 0.62)) {
      activeBuf = buf;
      det = detectPitch(buf, sr, dOpts);
    }
    if (activeBuf.length !== prevWinSize) {
      this.hasPrevFlux = false;
    }
    this.lastWindowSize = activeBuf.length;

    // Gate de entrada a partir de idle (barra transientes fracos)
    const minEntryConfidence = Math.max(0.50, this.minClarity + 0.04);
    if (det && this.lastValid === null && det.confidence < minEntryConfidence) {
      det = null;
    }

    // P2-10 (rev3.5): exige 2 quadros consecutivos estáveis (<= 35 c) para sair de idle quando
    // confiança < 0.86 ou harmStrongCount <= 2 (barra batidas de tampo τ=62 ms, fala rápida e chiado grave
    // sem atrasar cordas limpas de violão de nylon!)
    if (det && this.lastValid === null && det.confidence < 0.72 && det.harmStrongCount <= 2) {
      const sameEntry =
        this.entryCandFreq > 0 &&
        nowMs - this.entryCandMs <= 120 &&
        Math.abs(cents(det.freq, this.entryCandFreq)) <= 35;
      if (!sameEntry) {
        this.entryCandFreq = det.freq;
        this.entryCandMs = nowMs;
        det = null;
      } else {
        this.entryCandFreq = 0;
        this.entryCandMs = -Infinity;
      }
    } else if (det && this.lastValid === null) {
      this.entryCandFreq = 0;
      this.entryCandMs = -Infinity;
    }

    // P0-2 (rev3.5): bloqueia hum estacionário de rede 50/60/100/120/150/180 Hz + picos calibrados da sala
    if (det && this._isStationaryMainsHum(det, raw, prevRms, nowMs)) {
      this._updateNoiseFloor(raw.rms, false);
      this.lowSignalStartMs = null;
      return this._makeHoldOrIdle(nowMs, raw, db, 'idle', 0, 0, null);
    }

    // Recuperação anti-envenenamento: se o piso aprendeu a própria corda
    // como ruído, o gate bloqueia todas as leituras seguintes. Sinal forte
    // sem detecção merece uma segunda tentativa com piso limitado.
    if (!det && raw.rms > this.minRms * 10 && effectiveNoise > raw.rms / (this.snrGate * 1.25)) {
      dOpts.noiseFloor = raw.rms / (this.snrGate * 1.25);
      dOpts.fluxBandsOut = null;
      det = detectPitch(activeBuf, sr, dOpts);
      if (det) {
        this.noiseFloor = Math.min(this.noiseFloor, dOpts.noiseFloor);
        this.noiseRing.fill(this.noiseFloor);
      }
    }

    if (!det) {
      // Nunca aprende sinal alto de corda como ambiente. Calibração explícita
      // continua sendo a fonte para sala realmente barulhenta.
      if (raw.rms < 0.025 || (effectiveNoise > 0 && raw.rms < effectiveNoise * 1.6)) {
        this._updateNoiseFloor(raw.rms, false);
      }
      const aboveAmbient = raw.rms > Math.max(this.minRms * 0.85, effectiveNoise * 1.45);
      const isWeakSignal = aboveAmbient && raw.rms < Math.max(this.minRms * 6, effectiveNoise * this.snrGate * 2.2);
      if (isWeakSignal) {
        if (this.lowSignalStartMs === null) this.lowSignalStartMs = nowMs;
      } else {
        this.lowSignalStartMs = null;
      }
      const lowSignalMs = this.lowSignalStartMs !== null ? nowMs - this.lowSignalStartMs : 0;
      return this._makeHoldOrIdle(nowMs, raw, db, lowSignalMs > 900 ? 'low_signal' : 'idle', 0, lowSignalMs);
    }

    // P0-2 / P0-3 (rev3.5): fluxo espectral positivo PRÉ-AGC detecta tanto Bordão->Prima quanto Prima->Bordão!
    const fluxRes = this._computeSpectralFluxOnset(prevTrackedFreq);
    if (fluxRes.onset) {
      const settledPrevNote = nowMs - prevAttackMs >= 140;
      this.lastAttackMs = nowMs;
      if (settledPrevNote && prevTrackedFreq > 0 && fluxRes.highFreqHint > 0 && Math.abs(cents(det.freq, prevTrackedFreq)) <= 65) {
        this.highOnsetFreqHint = fluxRes.highFreqHint;
        this.highOnsetBaseFreq = prevTrackedFreq;
        this.highOnsetUntilMs = nowMs + 480;
        if (det.freq < fluxRes.highFreqHint * 0.65) {
          dOpts.fluxBandsOut = null;
          dOpts.prevTrackedFreq = prevTrackedFreq;
          dOpts.highOnsetFreqHint = fluxRes.highFreqHint;
          const detHigh = detectPitch(activeBuf, sr, dOpts);
          if (detHigh) det = detHigh;
        }
      } else if (settledPrevNote && prevTrackedFreq > 0 && fluxRes.lowFreqHint > 0 && Math.abs(cents(det.freq, prevTrackedFreq)) <= 65) {
        this.lowOnsetBaseFreq = prevTrackedFreq;
        this.lowOnsetUntilMs = nowMs + 680;
      }
    }

    // P0-3 (rev3.5): se há onset grave ativo (Prima forte -> Bordão suave) e o detector ainda está preso na prima,
    // re-roda com janela completa (8192) e resolução espectral direcionada pró-bordão (imune a suboitava da prima!)
    const lowOnsetActive =
      nowMs <= this.lowOnsetUntilMs &&
      this.lowOnsetBaseFreq > 0 &&
      Math.abs(cents(det.freq, this.lowOnsetBaseFreq)) <= 65 &&
      this.lowOnsetBaseFreq * 0.76 > callMinF * 1.08;
    if (lowOnsetActive) {
      dOpts.fluxBandsOut = null;
      dOpts.prevTrackedFreq = 0;
      dOpts.highOnsetFreqHint = 0;
      dOpts.lowOnsetPrevFreq = this.lowOnsetBaseFreq;
      const detLow = detectPitch(buf, sr, dOpts);
      dOpts.lowOnsetPrevFreq = 0;
      if (detLow && Math.abs(cents(detLow.freq, this.lowOnsetBaseFreq)) > 65) {
        det = detLow;
        this.lastWindowSize = buf.length;
      }
    }

    this.lowSignalStartMs = null;
    this._updateNoiseFloor(raw.rms, true);

    // P1-6 (rev3.5) + P1-5 (rev4.0): rastreia pico RMS da nota e congela lastValid limpo na cauda fraca ruidosa
    // (exige baixa clareza/confiança ou SNR degradada na cauda profunda para jamais bloquear giro suave de tarraxa!)
    if (this.lastValid !== null && this._freqHistLen >= 3) {
      const inWeakTail = this.notePeakRms > 0 && raw.rms < this.notePeakRms * 0.25;
      const inDeepTail =
        this.notePeakRms > 0 &&
        raw.rms < this.notePeakRms * 0.16 &&
        !this.isRamp &&
        nowMs - this.lastAttackMs > 500;
      const lowQualTail = inWeakTail && det.confidence < 0.58 && det.clarity < 0.68;
      const noisyDeepTail =
        inDeepTail &&
        (det.clarity < 0.70 && det.confidence < 0.70);
      const glitchTail =
        this.notePeakRms > 0 &&
        raw.rms < this.notePeakRms * 0.18 &&
        Math.abs(cents(det.freq, this.lastValid.freq)) > 10.0 &&
        det.confidence < 0.66 &&
        !this.isRamp &&
        nowMs - this.lastAttackMs > 600;
      if (lowQualTail || noisyDeepTail || glitchTail) {
        return this._makeHoldOrIdle(nowMs, raw, db, 'idle', 0, 0, det);
      }
    }
    if (det.confidence >= 0.70 && raw.rms > this.notePeakRms) {
      this.notePeakRms = raw.rms;
    }

    const sinceAttack = nowMs - this.lastAttackMs;
    const freshAfterAttack = sinceAttack >= 0 && sinceAttack <= 380;

    let entryWeight = Math.max(0.15, det.clarity * det.confidence * (sinceAttack > 130 ? 1.5 : 0.7));

    // 4. Seleção de alvo com histerese (modo cordas ou cromático) — zero-alloc via buffers pré-alocados
    let stringIndex = null;
    let isOctaveTarget = false;
    if (this.mode === 'chromatic') {
      const candNote = freqToChromaticNote(det.freq, this.a4, { preferFlats: this.preferFlats });
      const candMidi = candNote.midi;

      if (this.currentMidi === null) {
        this.currentMidi = candMidi;
        this._freqHistLen = 0;
        this.notePeakRms = raw.rms;
      } else if (candMidi === this.currentMidi) {
        this.pendingTarget = null;
        this.pendingCount = 0;
        this._pendingLen = 0;
      } else {
        const curRef = this.a4 * Math.pow(2, (this.currentMidi - 69) / 12);
        const distCur = Math.abs(cents(det.freq, curRef));
        const distCand = Math.abs(candNote.cents);
        const beyondHysteresis = distCur - distCand > this.chromaticHysteresisCents;

        if (!beyondHysteresis) {
          this.pendingTarget = null;
          this.pendingCount = 0;
          this._pendingLen = 0;
        } else {
          const prevFreq = this._freqHistLen ? weightedMedian(this._freqHistBuf, this._freqHistLen) : det.freq;
          const jumpCents = Math.abs(cents(det.freq, prevFreq));
          const looksLikeOctaveJump = Math.abs(jumpCents - 1200) < 70 || Math.abs(jumpCents - 2400) < 70;
          const needed = freshAfterAttack
            ? Math.min(2, this.switchConfirmFrames)
            : (looksLikeOctaveJump ? this.octaveSwitchConfirmFrames : Math.min(2, this.switchConfirmFrames));

          if (this.pendingTarget === candMidi) {
            this.pendingCount++;
            this._pushPending(det.freq, det.clarity, det.confidence, entryWeight, nowMs);
          } else {
            this.pendingTarget = candMidi;
            this.pendingCount = 1;
            this._pendingLen = 0;
            this._pushPending(det.freq, det.clarity, det.confidence, entryWeight, nowMs);
          }

          if (this.pendingCount >= needed) {
            this.currentMidi = candMidi;
            this._adoptPendingIntoHist();
            this.pendingTarget = null;
            this.pendingCount = 0;
            this.rawRingLen = 0;
            this.isRamp = false;
            this.notePeakRms = raw.rms;
          } else {
            return this._makeHoldOrIdle(nowMs, raw, db, 'idle', 0, 0, det);
          }
        }
      }
    } else {
      const matched = matchStringTargetInto(det.freq, this.strings, this.lockedString, this.lockedOctavePref, this._matchOut);
      if (this.lockedString !== null) {
        stringIndex = this.lockedString;
        isOctaveTarget = matched.isOctave;
        if (isOctaveTarget !== this.currentIsOctave) {
          this.currentIsOctave = isOctaveTarget;
          this._freqHistLen = 0;
          this.rawRingLen = 0;
          this.isRamp = false;
          this.notePeakRms = raw.rms;
        }
      } else {
        const candIdx = matched.index;
        const candOct = matched.isOctave;
        if (this.currentString === null) {
          this.currentString = candIdx;
          this.currentIsOctave = candOct;
          this._freqHistLen = 0;
          this.notePeakRms = raw.rms;
        } else if (candIdx === this.currentString && candOct === this.currentIsOctave) {
          this.pendingTarget = null;
          this.pendingIsOctave = false;
          this.pendingCount = 0;
          this._pendingLen = 0;
        } else {
          const curStr = this.strings[this.currentString];
          const curTargetF = this.currentIsOctave && Number.isFinite(curStr.octaveF) ? curStr.octaveF : curStr.f;
          const distCur = Math.abs(cents(det.freq, curTargetF));
          const distCand = matched.distCents;
          const obviousSwitch = distCand <= 42 && distCur >= 95 && det.confidence >= 0.68;
          const beyondHysteresis = obviousSwitch || distCur - distCand > this.stringHysteresisCents;

          if (!beyondHysteresis) {
            this.pendingTarget = null;
            this.pendingIsOctave = false;
            this.pendingCount = 0;
            this._pendingLen = 0;
          } else {
            const prevFreq = this._freqHistLen ? weightedMedian(this._freqHistBuf, this._freqHistLen) : det.freq;
            const jumpCents = Math.abs(cents(det.freq, prevFreq));
            const looksLikeOctaveJump = Math.abs(jumpCents - 1200) < 70 || Math.abs(jumpCents - 2400) < 70;
            const needed = obviousSwitch
              ? 1
              : freshAfterAttack || lowOnsetActive
                ? Math.min(2, this.switchConfirmFrames)
                : (looksLikeOctaveJump ? this.octaveSwitchConfirmFrames : this.switchConfirmFrames);

            if (this.pendingTarget === candIdx && this.pendingIsOctave === candOct) {
              this.pendingCount++;
              this._pushPending(det.freq, det.clarity, det.confidence, entryWeight, nowMs);
            } else {
              this.pendingTarget = candIdx;
              this.pendingIsOctave = candOct;
              this.pendingCount = 1;
              this._pendingLen = 0;
              this._pushPending(det.freq, det.clarity, det.confidence, entryWeight, nowMs);
            }

            if (this.pendingCount >= needed) {
              this.currentString = candIdx;
              this.currentIsOctave = candOct;
              this._adoptPendingIntoHist();
              this.pendingTarget = null;
              this.pendingIsOctave = false;
              this.pendingCount = 0;
              if (this.highOnsetBaseFreq > 0 && det.freq >= this.highOnsetBaseFreq * 1.72) {
                this.highOnsetFreqHint = det.freq;
                this.highOnsetUntilMs = Math.max(this.highOnsetUntilMs, nowMs + 650);
              } else {
                this.highOnsetFreqHint = 0;
                this.highOnsetBaseFreq = 0;
              }
              if (this.lowOnsetBaseFreq > 0 && det.freq <= this.lowOnsetBaseFreq * 0.76) {
                this.lowOnsetUntilMs = Math.max(this.lowOnsetUntilMs, nowMs + 600);
              } else {
                this.lowOnsetUntilMs = -Infinity;
                this.lowOnsetBaseFreq = 0;
              }
              this.rawRingLen = 0;
              this.lastRampStepSign = 0;
              this.reversalCount = 0;
              this.isRamp = false;
              this.notePeakRms = raw.rms;
            } else {
              return this._makeHoldOrIdle(nowMs, raw, db, 'idle', 0, 0, det);
            }
          }
        }
        stringIndex = this.currentString;
        isOctaveTarget = this.currentIsOctave;
      }
    }

    // 5. Estabilização por mediana ponderada + detecção de rampa de tarraxa
    if (this._freqHistLen >= 2) {
      const curMed = weightedMedian(this._freqHistBuf, this._freqHistLen);
      const jump = Math.abs(cents(det.freq, curMed));
      const isSpecHint = hintValid && det.estimators && det.estimators.method === 'SPEC';
      if (!isSpecHint && jump > 90 && (det.clarity < 0.85 || det.confidence < 0.72) && nowMs - this.lastValidMs < 350) {
        return this._makeHoldOrIdle(nowMs, raw, db, 'idle', 0, 0, det);
      }
    }

    this._updateRampState(det.freq, det.confidence, nowMs);

    if (freshAfterAttack && det.clarity >= 0.86 && this._freqHistLen > 0) {
      this._filterFreqHistFresh(nowMs);
    }

    const effectiveMedianSize = this.isRamp
      ? Math.min(2, this.medianSize)
      : Math.min(3, this.medianSize);

    if (this.isRamp) {
      entryWeight *= 3.0;
    }

    this._pushFreqHist(det.freq, det.clarity, det.confidence, entryWeight, nowMs, effectiveMedianSize);

    const stableFreq = weightedMedian(this._freqHistBuf, this._freqHistLen);
    const gateRms = Math.max(this.minRms, this.noiseFloor * this.snrGate);

    let stringObj = null;
    let targetFreq = stableFreq;
    let diffCents = 0;
    let hzDiff = 0;

    const noteDst = this.reuseResult ? this._noteOut : { name: '', letter: '', accidental: '', octave: 0, midi: 0, freq: 0, cents: 0, hzDiff: 0 };

    if (this.mode === 'chromatic') {
      const cn = freqToChromaticNote(stableFreq, this.a4, { preferFlats: this.preferFlats });
      const curMidiFreq = this.a4 * Math.pow(2, (this.currentMidi - 69) / 12);
      const curMidiCents = cents(stableFreq, curMidiFreq);
      if (Math.abs(curMidiCents) <= 65 && cn.midi !== this.currentMidi) {
        const refNote = freqToChromaticNote(curMidiFreq, this.a4, { preferFlats: this.preferFlats });
        noteDst.name = refNote.name;
        noteDst.letter = refNote.letter;
        noteDst.accidental = refNote.accidental;
        noteDst.octave = refNote.octave;
        noteDst.midi = refNote.midi;
        noteDst.freq = refNote.freq;
        noteDst.cents = curMidiCents;
        noteDst.hzDiff = stableFreq - curMidiFreq;
      } else {
        noteDst.name = cn.name;
        noteDst.letter = cn.letter;
        noteDst.accidental = cn.accidental;
        noteDst.octave = cn.octave;
        noteDst.midi = cn.midi;
        noteDst.freq = cn.freq;
        noteDst.cents = cn.cents;
        noteDst.hzDiff = cn.hzDiff;
      }
      targetFreq = noteDst.freq;
      diffCents = noteDst.cents;
      hzDiff = stableFreq - targetFreq;
    } else {
      stringObj = this.strings[stringIndex];
      const useOct = Boolean(isOctaveTarget && Number.isFinite(stringObj.octaveF));
      targetFreq = useOct ? stringObj.octaveF : stringObj.f;
      diffCents = cents(stableFreq, targetFreq);
      hzDiff = stableFreq - targetFreq;
      const nm = stringObj.name;
      noteDst.name = nm;
      noteDst.letter = nm.charAt(0);
      noteDst.accidental = nm.length > 1 ? nm.slice(1) : '';
      noteDst.octave = useOct ? (stringObj.octaveOct ?? (stringObj.oct + 1)) : stringObj.oct;
      noteDst.midi = useOct ? (stringObj.octaveMidi ?? (stringObj.midi + 12)) : stringObj.midi;
      noteDst.freq = targetFreq;
      noteDst.cents = diffCents;
      noteDst.hzDiff = hzDiff;
    }

    const estSrc = det.estimators;
    const estDst = this.reuseResult
      ? this._estOut
      : { mpmFreq: 0, yinFreq: null, specFreq: null, method: '' };
    if (estSrc) {
      estDst.mpmFreq = estSrc.mpmFreq;
      estDst.yinFreq = estSrc.yinFreq;
      estDst.specFreq = estSrc.specFreq;
      estDst.method = estSrc.method;
    }

    const noiseDb = rmsToDb(this.noiseFloor);
    const levelNorm = rmsToLevelNorm(raw.rms);
    const gateNorm = rmsToLevelNorm(gateRms);

    // Atualiza snapshot interno persistente (_lastValidObj) sem alocar
    const lv = this._lastValidObj;
    const lvNote = this._lastValidNote;
    lvNote.name = noteDst.name; lvNote.letter = noteDst.letter; lvNote.accidental = noteDst.accidental;
    lvNote.octave = noteDst.octave; lvNote.midi = noteDst.midi; lvNote.freq = noteDst.freq;
    lvNote.cents = noteDst.cents; lvNote.hzDiff = noteDst.hzDiff;
    const lvEst = this._lastValidEst;
    lvEst.mpmFreq = estDst.mpmFreq; lvEst.yinFreq = estDst.yinFreq; lvEst.specFreq = estDst.specFreq; lvEst.method = estDst.method;

    lv.status = 'detected';
    lv.mode = this.mode;
    lv.freq = stableFreq;
    lv.rawFreq = det.freq;
    lv.targetFreq = targetFreq;
    lv.hzDiff = hzDiff;
    lv.clarity = det.clarity;
    lv.confidence = det.confidence;
    lv.yin = det.yin;
    lv.windowSize = det.windowSize;
    lv.estimators = lvEst;
    lv.isRamp = this.isRamp;
    lv.isOctaveTarget = isOctaveTarget;
    lv.rms = raw.rms;
    lv.db = db;
    lv.noiseFloor = this.noiseFloor;
    lv.noiseDb = noiseDb;
    lv.levelNorm = levelNorm;
    lv.gateNorm = gateNorm;
    lv.gainApplied = det.gainApplied;
    lv.clipped = det.clipped;
    lv.stringIndex = stringIndex;
    lv.string = stringObj;
    lv.note = lvNote;
    lv.cents = diffCents;
    lv.holding = false;
    lv.holdProgress = 0;
    lv.silentMs = 0;
    lv.lowSignalMs = 0;
    lv.stableCount = this._freqHistLen;

    this.lastValid = lv;
    this.lastValidMs = nowMs;

    if (this.reuseResult) {
      const out = this._resultOut;
      out.status = 'detected';
      out.mode = this.mode;
      out.freq = stableFreq;
      out.rawFreq = det.freq;
      out.targetFreq = targetFreq;
      out.hzDiff = hzDiff;
      out.clarity = det.clarity;
      out.confidence = det.confidence;
      out.yin = det.yin;
      out.windowSize = det.windowSize;
      out.estimators = estDst;
      out.isRamp = this.isRamp;
      out.isOctaveTarget = isOctaveTarget;
      out.rms = raw.rms;
      out.db = db;
      out.noiseFloor = this.noiseFloor;
      out.noiseDb = noiseDb;
      out.levelNorm = levelNorm;
      out.gateNorm = gateNorm;
      out.gainApplied = det.gainApplied;
      out.clipped = det.clipped;
      out.stringIndex = stringIndex;
      out.string = stringObj;
      out.note = noteDst;
      out.cents = diffCents;
      out.holding = false;
      out.holdProgress = 0;
      out.silentMs = 0;
      out.lowSignalMs = 0;
      out.stableCount = this._freqHistLen;
      return out;
    }

    return {
      status: 'detected',
      mode: this.mode,
      freq: stableFreq,
      rawFreq: det.freq,
      targetFreq,
      hzDiff,
      clarity: det.clarity,
      confidence: det.confidence,
      yin: det.yin,
      windowSize: det.windowSize,
      estimators: estDst,
      isRamp: this.isRamp,
      isOctaveTarget,
      rms: raw.rms,
      db,
      noiseFloor: this.noiseFloor,
      noiseDb,
      levelNorm,
      gateNorm,
      gainApplied: det.gainApplied,
      clipped: det.clipped,
      stringIndex,
      string: stringObj,
      note: noteDst,
      cents: diffCents,
      holding: false,
      holdProgress: 0,
      silentMs: 0,
      lowSignalMs: 0,
      stableCount: this._freqHistLen,
    };
  }

  _makeHoldOrIdle(nowMs, raw, db, fallbackStatus, silentMs, lowSignalMs, det = null) {
    const gateRms = Math.max(this.minRms, this.noiseFloor * this.snrGate);
    const sinceValid = nowMs - this.lastValidMs;
    const canHold =
      fallbackStatus !== 'no_signal' &&
      this.lastValid !== null &&
      sinceValid >= 0 &&
      sinceValid <= this.holdMs;

    const noiseDb = rmsToDb(this.noiseFloor);
    const levelNorm = rmsToLevelNorm(raw.rms);
    const gateNorm = rmsToLevelNorm(gateRms);

    if (canHold) {
      const lv = this.lastValid;
      const st = fallbackStatus === 'attack' ? 'attack' : 'holding';
      const holdProg = Math.min(1, sinceValid / Math.max(1, this.holdMs));
      if (this.reuseResult) {
        const out = this._resultOut;
        out.status = st;
        out.mode = lv.mode;
        out.freq = lv.freq;
        out.rawFreq = det ? det.freq : null;
        out.targetFreq = lv.targetFreq;
        out.hzDiff = lv.hzDiff;
        out.clarity = lv.clarity;
        out.confidence = lv.confidence;
        out.yin = lv.yin;
        out.windowSize = det ? det.windowSize : this.lastWindowSize;
        out.estimators = lv.estimators;
        out.isRamp = det ? this.isRamp : false;
        out.isOctaveTarget = lv.isOctaveTarget;
        out.rms = raw.rms;
        out.db = db;
        out.noiseFloor = this.noiseFloor;
        out.noiseDb = noiseDb;
        out.levelNorm = levelNorm;
        out.gateNorm = gateNorm;
        out.gainApplied = lv.gainApplied;
        out.clipped = raw.clipped;
        out.stringIndex = lv.stringIndex;
        out.string = lv.string;
        out.note = lv.note;
        out.cents = lv.cents;
        out.holding = true;
        out.holdProgress = holdProg;
        out.silentMs = silentMs;
        out.lowSignalMs = lowSignalMs;
        out.stableCount = lv.stableCount;
        return out;
      }
      return {
        ...lv,
        status: st,
        rawFreq: det ? det.freq : null,
        windowSize: det ? det.windowSize : this.lastWindowSize,
        isRamp: det ? this.isRamp : false,
        rms: raw.rms,
        db,
        noiseFloor: this.noiseFloor,
        noiseDb,
        levelNorm,
        gateNorm,
        clipped: raw.clipped,
        holding: true,
        holdProgress: holdProg,
        silentMs,
        lowSignalMs,
      };
    }

    if (sinceValid > this.holdMs) {
      this._freqHistLen = 0;
      this.lastValid = null;
      this.rawRingLen = 0;
      this.isRamp = false;
      this.mainsNoteProtected = false;
      this._wasInMainsBand = false;
      this.humRingLen = 0;
      this.humRingPos = 0;
      this.notePeakRms = 0;
      if (this.mode === 'chromatic') {
        this.currentMidi = null;
      } else if (this.lockedString === null) {
        this.currentString = null;
        this.currentIsOctave = false;
      }
    }

    const lockedObj =
      this.mode === 'strings' && this.lockedString !== null
        ? this.strings[this.lockedString] ?? null
        : null;

    if (this.reuseResult) {
      const out = this._resultOut;
      out.status = fallbackStatus;
      out.mode = this.mode;
      out.freq = null;
      out.rawFreq = det ? det.freq : null;
      out.targetFreq = lockedObj ? lockedObj.f : null;
      out.hzDiff = null;
      out.clarity = det ? det.clarity : 0;
      out.confidence = det ? det.confidence : 0;
      out.yin = det ? det.yin : 1;
      out.windowSize = det ? det.windowSize : this.lastWindowSize;
      out.estimators = det ? det.estimators : null;
      out.isRamp = false;
      out.isOctaveTarget = false;
      out.rms = raw.rms;
      out.db = db;
      out.noiseFloor = this.noiseFloor;
      out.noiseDb = noiseDb;
      out.levelNorm = levelNorm;
      out.gateNorm = gateNorm;
      out.gainApplied = det ? det.gainApplied : 1;
      out.clipped = raw.clipped;
      out.stringIndex = this.mode === 'strings' ? this.lockedString : null;
      out.string = lockedObj;
      out.note = null;
      out.cents = null;
      out.holding = false;
      out.holdProgress = 0;
      out.silentMs = silentMs;
      out.lowSignalMs = lowSignalMs;
      out.stableCount = 0;
      return out;
    }

    return {
      status: fallbackStatus,
      mode: this.mode,
      freq: null,
      rawFreq: det ? det.freq : null,
      targetFreq: lockedObj ? lockedObj.f : null,
      hzDiff: null,
      clarity: det ? det.clarity : 0,
      confidence: det ? det.confidence : 0,
      yin: det ? det.yin : 1,
      windowSize: det ? det.windowSize : this.lastWindowSize,
      estimators: det ? det.estimators : null,
      isRamp: false,
      isOctaveTarget: false,
      rms: raw.rms,
      db,
      noiseFloor: this.noiseFloor,
      noiseDb,
      levelNorm,
      gateNorm,
      gainApplied: det ? det.gainApplied : 1,
      clipped: raw.clipped,
      stringIndex: this.mode === 'strings' ? this.lockedString : null,
      string: lockedObj,
      note: null,
      cents: null,
      holding: false,
      holdProgress: 0,
      silentMs,
      lowSignalMs,
      stableCount: 0,
    };
  }
}

// ---------- Calibrador de ambiente (v4.0 — 2 s de silêncio: piso RMS + perfil espectral estacionário) ----------
export class AmbientCalibrator {
  constructor(opts = {}) {
    this.durationMs = opts.durationMs ?? 2000;
    this.maxFrames = opts.maxFrames ?? 120;
    this.rmsSamples = new Float64Array(this.maxFrames);
    this.peakBins = new Uint16Array(512);
    this.peakBinFreqSum = new Float64Array(512);
    this.reset(0);
  }

  reset(startMs = 0) {
    this.startMs = startMs;
    this.frameCount = 0;
    this.validFrames = 0;
    this.zeroFrames = 0;
    this.lastDf = 0;
    this.peakBins.fill(0);
    this.peakBinFreqSum.fill(0);
  }

  addFrame(buf, sr, nowMs = 0) {
    // P0-1 (rev4.0): reancora startMs se a calibração foi armada com startMs=0
    // ou se o chamador usou outro relógio (ex.: Date.now() vs requestAnimationFrame)
    if (
      nowMs > 0 &&
      ((this.frameCount === 0 && this.startMs === 0) ||
        nowMs < this.startMs ||
        nowMs - this.startMs > Math.max(60000, this.durationMs * 10))
    ) {
      this.startMs = nowMs;
    }
    this.frameCount++;
    const n = buf ? buf.length : 0;
    let rms = 0;
    let peak = 0;
    if (n >= 512 && sr > 0) {
      let mean = 0;
      for (let i = 0; i < n; i++) mean += buf[i];
      mean /= n;
      let sq = 0;
      for (let i = 0; i < n; i++) {
        const v = buf[i] - mean;
        sq += v * v;
        const av = Math.abs(v);
        if (av > peak) peak = av;
      }
      rms = Math.sqrt(sq / n);
    }

    if (peak < 1e-7) {
      this.zeroFrames++;
    } else if (this.validFrames < this.maxFrames) {
      this.rmsSamples[this.validFrames++] = rms;
      // Analisa picos estacionários estreitos em 40..360 Hz (rede 50/60/100/120/150/180/240 Hz, ventilador)
      if (n >= 1024 && sr > 0) {
        const sc = getScratch(n);
        let mean = 0;
        for (let i = 0; i < n; i++) mean += buf[i];
        mean /= n;
        for (let i = 0; i < n; i++) sc.x[i] = buf[i] - mean;
        const spec = computeSpectrum(sc.x, n, sr, sc, 40, 400, false);
        this.lastDf = spec.df;
        const noise = Math.max(spec.noiseFloor, 1e-9);
        const bLo = Math.max(2, Math.floor(40 / spec.df));
        const bHi = Math.min(Math.min(spec.half - 2, this.peakBins.length - 1), Math.ceil(360 / spec.df));
        for (let b = bLo; b <= bHi; b++) {
          const m1 = spec.mag[b];
          if (m1 >= spec.mag[b - 1] && m1 >= spec.mag[b + 1] && m1 / noise >= 5.5) {
            const pk = peakInfoNear(spec, b * spec.df, spec.df * 1.5, sc.pkA);
            if (pk.matched) {
              const binKey = Math.max(2, Math.min(this.peakBins.length - 1, Math.round(pk.freq / spec.df)));
              this.peakBins[binKey]++;
              this.peakBinFreqSum[binKey] += pk.freq;
            }
          }
        }
      }
    }

    const elapsedMs = Math.max(0, nowMs - this.startMs);
    const progress = Math.min(1, elapsedMs / Math.max(1, this.durationMs));
    return {
      done: elapsedMs >= this.durationMs,
      progress,
      elapsedMs,
      rms,
      db: rmsToDb(rms),
    };
  }

  finalize() {
    if (this.validFrames === 0) {
      return {
        noiseFloor: 0,
        noiseDb: -120,
        humFreqs: [],
        frameCount: this.frameCount,
        validFrames: 0,
        quality: 'no_signal',
        summary: 'Sem sinal do microfone durante a calibração.',
      };
    }

    const view = this.rmsSamples.subarray(0, this.validFrames);
    view.sort();
    // Usa percentil 65 (robusto contra estalos isolados no fim da calibração e fiel ao piso estacionário)
    const p65Idx = Math.min(this.validFrames - 1, Math.floor(this.validFrames * 0.65));
    const noiseFloor = view[p65Idx];
    const noiseDb = rmsToDb(noiseFloor);

    // Picos espectrais persistentes em >= 60% dos quadros válidos
    const humFreqs = [];
    const minHits = Math.max(3, Math.ceil(this.validFrames * 0.60));
    for (let b = 2; b < this.peakBins.length && humFreqs.length < 6; b++) {
      if (this.peakBins[b] >= minHits) {
        const avgF = this.peakBinFreqSum[b] / this.peakBins[b];
        if (!humFreqs.some((existing) => Math.abs(existing - avgF) < 3.0)) {
          humFreqs.push(Number(avgF.toFixed(2)));
        }
      }
    }

    let quality = 'quiet';
    let label = 'Ambiente silencioso';
    if (noiseDb > -40) {
      quality = 'noisy';
      label = 'Ambiente barulhento';
    } else if (noiseDb > -54) {
      quality = 'moderate';
      label = 'Ruído moderado';
    }
    const humTxt = humFreqs.length > 0 ? ` · ${humFreqs.map((f) => `${Math.round(f)} Hz`).join('/')} filtrados` : '';
    return {
      noiseFloor,
      noiseDb,
      humFreqs,
      frameCount: this.frameCount,
      validFrames: this.validFrames,
      quality,
      summary: `${label} (${noiseDb.toFixed(0)} dB)${humTxt}`,
    };
  }
}
