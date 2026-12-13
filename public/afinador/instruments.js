// app/instruments.js — Catálogo de instrumentos, afinações, faixas de frequência e conversões cents/Hz (puro, sem DOM).

const NOTE_NAMES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const NOTE_NAMES_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

export function midiToFreq(midi, a4 = 440) {
  const ref = Number.isFinite(a4) ? Math.max(400, Math.min(480, a4)) : 440;
  return ref * Math.pow(2, (midi - 69) / 12);
}

export function centsBetween(freq, refFreq) {
  return 1200 * Math.log2(freq / refFreq);
}

export function freqAtCents(refFreq, diffCents) {
  return refFreq * Math.pow(2, diffCents / 1200);
}

export function hzDelta(freq, refFreq) {
  return freq - refFreq;
}

export function splitNoteName(noteName) {
  if (!noteName || typeof noteName !== 'string') {
    return { letter: '–', accidental: '' };
  }
  const letter = noteName[0];
  const accRaw = noteName.slice(1);
  if (accRaw === '#' || accRaw === '♯') return { letter, accidental: '♯' };
  if (accRaw === 'b' || accRaw === '♭') return { letter, accidental: '♭' };
  return { letter, accidental: '' };
}

export function formatNoteAscii(noteName) {
  return String(noteName || '').replace('♯', '#').replace('♭', 'b');
}

export function freqToChromaticNote(freq, a4 = 440, { preferFlats = false } = {}) {
  const refA4 = Number.isFinite(a4) ? Math.max(400, Math.min(480, a4)) : 440;
  const midiFloat = 69 + 12 * Math.log2(freq / refA4);
  const midi = Math.round(midiFloat);
  const table = preferFlats ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP;
  const name = table[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  const refFreq = midiToFreq(midi, refA4);
  const diffCents = centsBetween(freq, refFreq);
  const diffHz = hzDelta(freq, refFreq);
  return {
    name,
    octave,
    midi,
    freq: refFreq,
    cents: diffCents,
    hzDiff: diffHz,
    ...splitNoteName(name),
  };
}

export const INSTRUMENTS = [
  {
    id: 'guitar',
    name: 'Violão',
    shortName: 'Violão',
    subtitle: 'Nylon ou aço · 6 cordas',
    timbre: 'nylon',
    layout: 'head-3x3',
    tunings: [
      {
        id: 'standard',
        name: 'Padrão',
        shortName: 'Padrão',
        notesLabel: 'E A D G B E',
        preferFlats: false,
        strings: [
          { name: 'E', oct: 2, label: '6ª', midi: 40 },
          { name: 'A', oct: 2, label: '5ª', midi: 45 },
          { name: 'D', oct: 3, label: '4ª', midi: 50 },
          { name: 'G', oct: 3, label: '3ª', midi: 55 },
          { name: 'B', oct: 3, label: '2ª', midi: 59 },
          { name: 'E', oct: 4, label: '1ª', midi: 64 },
        ],
      },
      {
        id: 'drop-d',
        name: 'Drop D',
        shortName: 'Drop D',
        notesLabel: 'D A D G B E',
        preferFlats: false,
        strings: [
          { name: 'D', oct: 2, label: '6ª', midi: 38 },
          { name: 'A', oct: 2, label: '5ª', midi: 45 },
          { name: 'D', oct: 3, label: '4ª', midi: 50 },
          { name: 'G', oct: 3, label: '3ª', midi: 55 },
          { name: 'B', oct: 3, label: '2ª', midi: 59 },
          { name: 'E', oct: 4, label: '1ª', midi: 64 },
        ],
      },
      {
        id: 'dadgad',
        name: 'DADGAD',
        shortName: 'DADGAD',
        notesLabel: 'D A D G A D',
        preferFlats: false,
        strings: [
          { name: 'D', oct: 2, label: '6ª', midi: 38 },
          { name: 'A', oct: 2, label: '5ª', midi: 45 },
          { name: 'D', oct: 3, label: '4ª', midi: 50 },
          { name: 'G', oct: 3, label: '3ª', midi: 55 },
          { name: 'A', oct: 3, label: '2ª', midi: 57 },
          { name: 'D', oct: 4, label: '1ª', midi: 62 },
        ],
      },
      {
        id: 'half-down',
        name: 'Meio tom abaixo',
        shortName: '½ tom abaixo',
        notesLabel: 'Eb Ab Db Gb Bb Eb',
        preferFlats: true,
        strings: [
          { name: 'Eb', oct: 2, label: '6ª', midi: 39 },
          { name: 'Ab', oct: 2, label: '5ª', midi: 44 },
          { name: 'Db', oct: 3, label: '4ª', midi: 49 },
          { name: 'Gb', oct: 3, label: '3ª', midi: 54 },
          { name: 'Bb', oct: 3, label: '2ª', midi: 58 },
          { name: 'Eb', oct: 4, label: '1ª', midi: 63 },
        ],
      },
      {
        id: 'open-g',
        name: 'Open G',
        shortName: 'Open G',
        notesLabel: 'D G D G B D',
        preferFlats: false,
        strings: [
          { name: 'D', oct: 2, label: '6ª', midi: 38 },
          { name: 'G', oct: 2, label: '5ª', midi: 43 },
          { name: 'D', oct: 3, label: '4ª', midi: 50 },
          { name: 'G', oct: 3, label: '3ª', midi: 55 },
          { name: 'B', oct: 3, label: '2ª', midi: 59 },
          { name: 'D', oct: 4, label: '1ª', midi: 62 },
        ],
      },
      {
        id: 'open-d',
        name: 'Open D',
        shortName: 'Open D',
        notesLabel: 'D A D F# A D',
        preferFlats: false,
        strings: [
          { name: 'D', oct: 2, label: '6ª', midi: 38 },
          { name: 'A', oct: 2, label: '5ª', midi: 45 },
          { name: 'D', oct: 3, label: '4ª', midi: 50 },
          { name: 'F#', oct: 3, label: '3ª', midi: 54 },
          { name: 'A', oct: 3, label: '2ª', midi: 57 },
          { name: 'D', oct: 4, label: '1ª', midi: 62 },
        ],
      },
    ],
  },
  {
    id: 'electric',
    name: 'Guitarra',
    shortName: 'Guitarra',
    subtitle: '6 cordas',
    timbre: 'steel',
    layout: 'head-3x3',
    tunings: [
      {
        id: 'standard',
        name: 'Padrão',
        shortName: 'Padrão',
        notesLabel: 'E A D G B E',
        preferFlats: false,
        strings: [
          { name: 'E', oct: 2, label: '6ª', midi: 40 },
          { name: 'A', oct: 2, label: '5ª', midi: 45 },
          { name: 'D', oct: 3, label: '4ª', midi: 50 },
          { name: 'G', oct: 3, label: '3ª', midi: 55 },
          { name: 'B', oct: 3, label: '2ª', midi: 59 },
          { name: 'E', oct: 4, label: '1ª', midi: 64 },
        ],
      },
      {
        id: 'drop-d',
        name: 'Drop D',
        shortName: 'Drop D',
        notesLabel: 'D A D G B E',
        preferFlats: false,
        strings: [
          { name: 'D', oct: 2, label: '6ª', midi: 38 },
          { name: 'A', oct: 2, label: '5ª', midi: 45 },
          { name: 'D', oct: 3, label: '4ª', midi: 50 },
          { name: 'G', oct: 3, label: '3ª', midi: 55 },
          { name: 'B', oct: 3, label: '2ª', midi: 59 },
          { name: 'E', oct: 4, label: '1ª', midi: 64 },
        ],
      },
      {
        id: 'half-down',
        name: 'Meio tom abaixo',
        shortName: '½ tom abaixo',
        notesLabel: 'Eb Ab Db Gb Bb Eb',
        preferFlats: true,
        strings: [
          { name: 'Eb', oct: 2, label: '6ª', midi: 39 },
          { name: 'Ab', oct: 2, label: '5ª', midi: 44 },
          { name: 'Db', oct: 3, label: '4ª', midi: 49 },
          { name: 'Gb', oct: 3, label: '3ª', midi: 54 },
          { name: 'Bb', oct: 3, label: '2ª', midi: 58 },
          { name: 'Eb', oct: 4, label: '1ª', midi: 63 },
        ],
      },
    ],
  },
  {
    id: 'bass',
    name: 'Baixo 4 cordas',
    shortName: 'Baixo',
    subtitle: '4 cordas graves',
    timbre: 'bass',
    layout: 'head-2x2',
    tunings: [
      {
        id: 'standard',
        name: 'Padrão',
        shortName: 'Padrão',
        notesLabel: 'E A D G',
        preferFlats: false,
        strings: [
          { name: 'E', oct: 1, label: '4ª', midi: 28 },
          { name: 'A', oct: 1, label: '3ª', midi: 33 },
          { name: 'D', oct: 2, label: '2ª', midi: 38 },
          { name: 'G', oct: 2, label: '1ª', midi: 43 },
        ],
      },
      {
        id: 'drop-d',
        name: 'Drop D',
        shortName: 'Drop D',
        notesLabel: 'D A D G',
        preferFlats: false,
        strings: [
          { name: 'D', oct: 1, label: '4ª', midi: 26 },
          { name: 'A', oct: 1, label: '3ª', midi: 33 },
          { name: 'D', oct: 2, label: '2ª', midi: 38 },
          { name: 'G', oct: 2, label: '1ª', midi: 43 },
        ],
      },
      {
        id: 'half-down',
        name: 'Meio tom abaixo',
        shortName: '½ tom abaixo',
        notesLabel: 'Eb Ab Db Gb',
        preferFlats: true,
        strings: [
          { name: 'Eb', oct: 1, label: '4ª', midi: 27 },
          { name: 'Ab', oct: 1, label: '3ª', midi: 32 },
          { name: 'Db', oct: 2, label: '2ª', midi: 37 },
          { name: 'Gb', oct: 2, label: '1ª', midi: 42 },
        ],
      },
    ],
  },
  {
    id: 'ukulele',
    name: 'Ukulele',
    shortName: 'Ukulele',
    subtitle: '4 cordas',
    timbre: 'nylon',
    layout: 'head-2x2',
    tunings: [
      {
        id: 'standard',
        name: 'Padrão (C)',
        shortName: 'Padrão (C)',
        notesLabel: 'G4 C4 E4 A4',
        preferFlats: false,
        strings: [
          { name: 'G', oct: 4, label: '4ª', midi: 67 },
          { name: 'C', oct: 4, label: '3ª', midi: 60 },
          { name: 'E', oct: 4, label: '2ª', midi: 64 },
          { name: 'A', oct: 4, label: '1ª', midi: 69 },
        ],
      },
      {
        id: 'low-g',
        name: 'Low G',
        shortName: 'Low G',
        notesLabel: 'G3 C4 E4 A4',
        preferFlats: false,
        strings: [
          { name: 'G', oct: 3, label: '4ª', midi: 55 },
          { name: 'C', oct: 4, label: '3ª', midi: 60 },
          { name: 'E', oct: 4, label: '2ª', midi: 64 },
          { name: 'A', oct: 4, label: '1ª', midi: 69 },
        ],
      },
    ],
  },
  {
    id: 'cavaquinho',
    name: 'Cavaquinho',
    shortName: 'Cavaquinho',
    subtitle: '4 cordas',
    timbre: 'steel',
    layout: 'head-2x2',
    tunings: [
      {
        id: 'standard',
        name: 'Padrão (D G B D)',
        shortName: 'Padrão',
        notesLabel: 'D4 G4 B4 D5',
        preferFlats: false,
        strings: [
          { name: 'D', oct: 4, label: '4ª', midi: 62 },
          { name: 'G', oct: 4, label: '3ª', midi: 67 },
          { name: 'B', oct: 4, label: '2ª', midi: 71 },
          { name: 'D', oct: 5, label: '1ª', midi: 74 },
        ],
      },
      {
        id: 'sol',
        name: 'Em Sol (D G B E)',
        shortName: 'Em Sol',
        notesLabel: 'D4 G4 B4 E5',
        preferFlats: false,
        strings: [
          { name: 'D', oct: 4, label: '4ª', midi: 62 },
          { name: 'G', oct: 4, label: '3ª', midi: 67 },
          { name: 'B', oct: 4, label: '2ª', midi: 71 },
          { name: 'E', oct: 5, label: '1ª', midi: 76 },
        ],
      },
    ],
  },
  {
    id: 'viola',
    name: 'Viola Caipira',
    shortName: 'Viola Caipira',
    subtitle: '5 pares · 10 cordas',
    timbre: 'steel',
    layout: 'head-5-pairs',
    tunings: [
      {
        id: 'cebolao-d',
        name: 'Cebolão em Ré',
        shortName: 'Cebolão Ré',
        notesLabel: 'A D F# A D',
        preferFlats: false,
        strings: [
          { name: 'A', oct: 2, label: '5º par', midi: 45, octaveMidi: 57, pairHint: 'oitavado (A2/A3)' },
          { name: 'D', oct: 3, label: '4º par', midi: 50, octaveMidi: 62, pairHint: 'oitavado (D3/D4)' },
          { name: 'F#', oct: 3, label: '3º par', midi: 54, octaveMidi: 66, pairHint: 'oitavado (F#3/F#4)' },
          { name: 'A', oct: 3, label: '2º par', midi: 57, pairHint: 'uníssono' },
          { name: 'D', oct: 4, label: '1º par', midi: 62, pairHint: 'uníssono' },
        ],
      },
      {
        id: 'cebolao-e',
        name: 'Cebolão em Mi',
        shortName: 'Cebolão Mi',
        notesLabel: 'B E G# B E',
        preferFlats: false,
        strings: [
          { name: 'B', oct: 2, label: '5º par', midi: 47, octaveMidi: 59, pairHint: 'oitavado (B2/B3)' },
          { name: 'E', oct: 3, label: '4º par', midi: 52, octaveMidi: 64, pairHint: 'oitavado (E3/E4)' },
          { name: 'G#', oct: 3, label: '3º par', midi: 56, octaveMidi: 68, pairHint: 'oitavado (G#3/G#4)' },
          { name: 'B', oct: 3, label: '2º par', midi: 59, pairHint: 'uníssono' },
          { name: 'E', oct: 4, label: '1º par', midi: 64, pairHint: 'uníssono' },
        ],
      },
      {
        id: 'rio-abaixo',
        name: 'Rio Abaixo',
        shortName: 'Rio Abaixo',
        notesLabel: 'G D G B D',
        preferFlats: false,
        strings: [
          { name: 'G', oct: 2, label: '5º par', midi: 43, octaveMidi: 55, pairHint: 'oitavado (G2/G3)' },
          { name: 'D', oct: 3, label: '4º par', midi: 50, octaveMidi: 62, pairHint: 'oitavado (D3/D4)' },
          { name: 'G', oct: 3, label: '3º par', midi: 55, octaveMidi: 67, pairHint: 'oitavado (G3/G4)' },
          { name: 'B', oct: 3, label: '2º par', midi: 59, pairHint: 'uníssono' },
          { name: 'D', oct: 4, label: '1º par', midi: 62, pairHint: 'uníssono' },
        ],
      },
    ],
  },
  {
    id: 'mandolin',
    name: 'Bandolim',
    shortName: 'Bandolim',
    subtitle: '4 pares · 8 cordas',
    timbre: 'steel',
    layout: 'head-2x2',
    tunings: [
      {
        id: 'standard',
        name: 'Padrão (G D A E)',
        shortName: 'Padrão',
        notesLabel: 'G3 D4 A4 E5',
        preferFlats: false,
        strings: [
          { name: 'G', oct: 3, label: '4º par', midi: 55, pairHint: 'uníssono' },
          { name: 'D', oct: 4, label: '3º par', midi: 62, pairHint: 'uníssono' },
          { name: 'A', oct: 4, label: '2º par', midi: 69, pairHint: 'uníssono' },
          { name: 'E', oct: 5, label: '1º par', midi: 76, pairHint: 'uníssono' },
        ],
      },
    ],
  },
];

export const INSTRUMENT_MAP = Object.freeze(
  Object.fromEntries(INSTRUMENTS.map((inst) => [inst.id, inst]))
);

export function getInstrument(instrumentId) {
  return INSTRUMENT_MAP[instrumentId] ?? INSTRUMENT_MAP.guitar;
}

export function getTuning(instrumentId, tuningId) {
  const inst = getInstrument(instrumentId);
  return inst.tunings.find((t) => t.id === tuningId) ?? inst.tunings[0];
}

export function buildInstrumentStrings(instrumentId = 'guitar', tuningId = 'standard', a4 = 440) {
  const tuning = getTuning(instrumentId, tuningId);
  return tuning.strings.map((s) => {
    const built = {
      ...s,
      f: midiToFreq(s.midi, a4),
    };
    if (Number.isFinite(s.octaveMidi)) {
      built.octaveF = midiToFreq(s.octaveMidi, a4);
      built.octaveOct = (s.oct ?? 0) + 1;
    }
    return built;
  });
}

// Calcula faixa [minF, maxF] e highpass ideais para o modo e instrumento ativos.
// v3.0:
// - P1-1: Modo Cromático desce para minF=30 Hz (highpass 22 Hz), cobrindo 100% de C1 (32,7 Hz) a C6 (1046,5 Hz).
// - P0-1: Afinações com corda mais grave >= 70 Hz (Drop D 73,4 Hz, Eb2 77,8 Hz, DADGAD, Open G/D) mantêm
//   minF >= 62,5 Hz (barra 100% do hum de rede 50/60 Hz com folga de -280 a -380 cents abaixo de D2/Eb2).
// - P0-3: Considera octaveF (requintas oitavadas da Viola Caipira) ao calcular maxF.
export function getFrequencyRange(strings, mode = 'strings') {
  if (mode === 'chromatic') {
    return {
      minF: 30,      // cobre B0 (30.87 Hz), C1 (32.70 Hz), C#1 (34.65 Hz) até agudos
      maxF: 1150,    // cobre além de C6 (1046.5 Hz) e E5 do bandolim
      highpassHz: 22,
    };
  }
  const list = Array.isArray(strings) && strings.length ? strings : buildInstrumentStrings('guitar', 'standard', 440);
  let lowest = Infinity;
  let highest = 0;
  for (let i = 0; i < list.length; i++) {
    const f = list[i].f;
    if (f < lowest) lowest = f;
    if (f > highest) highest = f;
    if (Number.isFinite(list[i].octaveF) && list[i].octaveF > highest) {
      highest = list[i].octaveF;
    }
  }

  let minF;
  let highpassHz;
  if (lowest >= 80) {
    minF = Math.max(65, lowest * 0.78);
    highpassHz = 50;
  } else if (lowest >= 70) {
    // Drop D (73.42 Hz), DADGAD, Open G, Open D, Meio tom abaixo (77.78 Hz):
    // 62.5 Hz dá -278 cents abaixo de D2 e barra completamente zumbido de rede 60 Hz / 50 Hz.
    minF = Math.max(62.5, lowest * 0.84);
    highpassHz = 46;
  } else if (lowest >= 58) {
    minF = Math.max(48, lowest * 0.8);
    highpassHz = 36;
  } else {
    minF = Math.max(28, lowest * 0.72);
    highpassHz = 24;
  }

  // Margem superior de ~+5.5 semitons (1.38x) acima da corda (ou requinta) mais aguda
  const maxF = Math.min(1400, Math.max(highest * 1.38, highest + 80));
  return { minF, maxF, highpassHz };
}
