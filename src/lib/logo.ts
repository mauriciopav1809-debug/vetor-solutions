/**
 * Geometria oficial da logo Vetor Solutions, numa unidade u (y para baixo).
 * NÃO altere estes números: eles são a marca.
 * Letras: caixa 16 × 18, espaço 3 (passo 19), palavra com 92 de largura.
 */

export const COLORS = {
  red: '#DB3833',
  ink: '#141414',
  paper: '#FFFFFF',
  pixel: '#EDEDED',
  graphite: '#5C5C5C',
} as const;

export const LETTERS = {
  V: 'M0 0 4 0 4 8 8 12 12 8 12 0 16 0 16 10 8 18 0 10Z',
  E: 'M19 0 35 0 35 4 23 4 23 7 31 7 31 11 23 11 23 14 31 14 35 18 19 18Z',
  T: 'M38 0 54 0 54 4 48 4 48 18 44 14 44 4 38 4Z',
  O: 'M57 0 73 0 73 18 57 18ZM61 4 61 14 69 14 69 4Z',
  R: 'M76 0 92 0 92 11 85 11 92 18 86 18 80 12 80 18 76 18ZM80 4 80 7 88 7 88 4Z',
} as const;

/** Vértices do V, usados como "pontos de âncora" nas ilustrações. */
export const V_POINTS: [number, number][] = [
  [0, 0], [4, 0], [4, 8], [8, 12], [12, 8], [12, 0], [16, 0], [16, 10], [8, 18], [0, 10],
];

/** SOLUTIONS em Silkscreen convertido em curvas: 1 pixel da fonte = 1 u, topo em y=21, de x=38 a x=92. */
export const SOLUTIONS =
  'M39.0 22.0V21.0H42.0V22.0ZM41.0 25.0V24.0H39.0V23.0H38.0V22.0H39.0V23.0H41.0V24.0H42.0V25.0ZM38.0 26.0V25.0H41.0V26.0ZM45.75 26.0V25.0H44.75V22.0H45.75V21.0H47.75V22.0H48.75V25.0H47.75V26.0ZM45.75 24.96H47.75V22.04H45.75ZM51.5 26.0V21.0H52.5V25.0H54.5V26.0ZM58.25 26.0V25.0H57.25V21.0H58.25V25.0H60.25V26.0ZM60.25 25.0V21.0H61.25V25.0ZM65.0 26.0V22.0H64.0V21.0H67.0V22.0H66.0V26.0ZM69.75 26.0V21.0H70.75V26.0ZM74.5 26.0V25.0H73.5V22.0H74.5V21.0H76.5V22.0H77.5V25.0H76.5V26.0ZM74.5 24.96H76.5V22.04H74.5ZM80.25 26.0V21.0H81.25V22.0H82.25V23.0H83.25V24.0H84.25V21.0H85.25V26.0H84.25V25.0H83.25V24.0H82.25V23.0H81.25V26.0ZM89.0 22.0V21.0H92.0V22.0ZM91.0 25.0V24.0H89.0V23.0H88.0V22.0H89.0V23.0H91.0V24.0H92.0V25.0ZM88.0 26.0V25.0H91.0V26.0Z';

/** Cursor original do Windows. B = contorno preto, W = miolo branco, espaço = vazio. */
export const CURSOR_ROWS = [
  'B',
  'BB',
  'BWB',
  'BWWB',
  'BWWWB',
  'BWWWWB',
  'BWWWWWB',
  'BWWWWWWB',
  'BWWWWWWWB',
  'BWWWWWWWWB',
  'BWWWWWWWWWB',
  'BWWWWWWBBBBB',
  'BWWWBWWB',
  'BWWBBWWB',
  'BWB  BWWB',
  'BB   BWWB',
  'B     BWWB',
  '      BWWB',
  '       BB',
];

/** Canto superior esquerdo do cursor em relação ao V. */
export const CURSOR_ORIGIN = { x: -15, y: 0 };

/** Junta os pixels de uma cor em um único path (uma faixa por sequência horizontal). */
export function cursorPath(kind: 'B' | 'W', ox = CURSOR_ORIGIN.x, oy = CURSOR_ORIGIN.y): string {
  let d = '';
  CURSOR_ROWS.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (row[x] !== kind) { x++; continue; }
      let n = 1;
      while (row[x + n] === kind) n++;
      d += `M${ox + x} ${oy + y}h${n}v1h-${n}Z`;
      x += n;
    }
  });
  return d;
}

function inside(px: number, py: number, pts: [number, number][]): boolean {
  let hit = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** O V "rasterizado" em pixels de 1 u: é o V antes de virar vetor. */
export function vPixels(): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let y = 0; y < 18; y++)
    for (let x = 0; x < 16; x++)
      if (inside(x + 0.5, y + 0.49, V_POINTS)) out.push({ x, y });
  return out;
}

export const VIEWBOX = {
  full: '-17 -2 111 30',
  symbol: '-17 -2 35 23',
  /** Só VETOR com o cursor, sem a palavra SOLUTIONS (vitrine do site). Mesma geometria da logo completa. */
  wordmark: '-17 -2 111 23',
  /** Avatar: quadrado de 34 u, V descido 0,6 u para centralizar opticamente. */
  avatar: '0 0 34 34',
} as const;

export const AVATAR_V_OFFSET = { x: 9, y: 8.6 };
