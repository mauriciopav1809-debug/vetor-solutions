/**
 * Ícones de pixel do cartão de contato (/cartao/), na grade 16 × 16 da marca:
 * só horizontal e vertical, sem curvas. X = pixel aceso, . = vazio.
 */
export const ICONS = {
  whatsapp: [
    '.....XXXXXX.....',
    '...XX......XX...',
    '..X..........X..',
    '.X............X.',
    '.X..XXX.......X.',
    'X...XXX........X',
    'X...XX.........X',
    'X....XX........X',
    'X.....XX.......X',
    'X......XXXXXX..X',
    'X........XXXX..X',
    '.X.............X',
    '.X............X.',
    'X.X..........X..',
    'XX.XX......XX...',
    '.....XXXXXX.....',
  ],
  instagram: [
    '..XXXXXXXXXXXX..',
    '.XXXXXXXXXXXXXX.',
    'XX........XX..XX',
    'XX........XX..XX',
    'XX....XXXX....XX',
    'XX...XXXXXX...XX',
    'XX..XX....XX..XX',
    'XX..XX....XX..XX',
    'XX..XX....XX..XX',
    'XX..XX....XX..XX',
    'XX...XXXXXX...XX',
    'XX....XXXX....XX',
    'XX............XX',
    'XX............XX',
    '.XXXXXXXXXXXXXX.',
    '..XXXXXXXXXXXX..',
  ],
  site: [
    'XXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXX',
    'XX.XX.XX.......X',
    'XXXXXXXXXXXXXXXX',
    'XX.............X',
    'XX.............X',
    'XX...X.........X',
    'XX...XX........X',
    'XX...XXX.......X',
    'XX...XXXX......X',
    'XX...XXXXX.....X',
    'XX...XXX.......X',
    'XX...X.XX......X',
    'XX.......X.....X',
    'XX.............X',
    'XXXXXXXXXXXXXXXX',
  ],
  trabalhos: [
    'XXXXXXX..XXXXXXX',
    'XXXXXXX..XXXXXXX',
    'XX...XX..XX...XX',
    'XX...XX..XX...XX',
    'XX...XX..XX...XX',
    'XXXXXXX..XXXXXXX',
    'XXXXXXX..XXXXXXX',
    '................',
    '................',
    'XXXXXXX..XXXXXXX',
    'XXXXXXX..XXXXXXX',
    'XX...XX..XX...XX',
    'XX...XX..XX...XX',
    'XX...XX..XX...XX',
    'XXXXXXX..XXXXXXX',
    'XXXXXXX..XXXXXXX',
  ],
  contato: [
    '...XXXX.........',
    '..XXXXXX........',
    '..XXXXXX........',
    '..XXXXXX........',
    '..XXXXXX........',
    '...XXXX.........',
    '.............X..',
    '.XXXXXXXX....X..',
    'XXXXXXXXXX.XXXXX',
    'XXXXXXXXXX...X..',
    'XXXXXXXXXX...X..',
    'XXXXXXXXXX......',
    'XXXXXXXXXX......',
    'XXXXXXXXXX......',
    'XXXXXXXXXX......',
    '................',
  ],
  compartilhar: [
    '............XXX.',
    '...........XXXXX',
    '...........XXXXX',
    '.........XXXXXX.',
    '.......XX...X...',
    '.....XX.........',
    '.XXXX...........',
    'XXXXX...........',
    'XXXXX...........',
    '.XXXX...........',
    '.....XX.........',
    '.......XX.......',
    '.........XXXXXX.',
    '...........XXXXX',
    '...........XXXXX',
    '............XXX.',
  ],
  qr: [
    'XXXXXX....XXXXXX',
    'X....X.XX.X....X',
    'X.XX.X....X.XX.X',
    'X.XX.X.XX.X.XX.X',
    'X....X....X....X',
    'XXXXXX.XX.XXXXXX',
    '................',
    'X.XX.XXX..XX.X.X',
    '.X..X...XX..X.X.',
    '................',
    'XXXXXX.X.X.XX..X',
    'X....X...XX..X..',
    'X.XX.X.XX..XXXX.',
    'X.XX.X..X.X...XX',
    'X....X.XX..XX.X.',
    'XXXXXX..X.X.X.XX',
  ],
} as const;

export type IconName = keyof typeof ICONS;

/** Junta os pixels do ícone num path só (uma faixa por sequência horizontal). */
export function iconPath(name: IconName, ox = 0, oy = 0): string {
  let d = '';
  ICONS[name].forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (row[x] !== 'X') { x++; continue; }
      let n = 1;
      while (row[x + n] === 'X') n++;
      d += `M${ox + x} ${oy + y}h${n}v1h-${n}Z`;
      x += n;
    }
  });
  return d;
}
