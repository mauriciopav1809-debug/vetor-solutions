// Gera favicon, ícones de app, cursores e a imagem Open Graph a partir da geometria oficial da logo.
// Uso: npm run assets  (só é preciso rodar de novo se a logo mudar)
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { AVATAR_V_OFFSET, COLORS, LETTERS, SOLUTIONS, cursorPath } from '../src/lib/logo.ts';

const out = (f) => new URL(`../public/${f}`, import.meta.url);
const svg = (attrs, body) => `<svg xmlns="http://www.w3.org/2000/svg" ${attrs}>${body}</svg>`;

const cursor = (ox, oy) =>
  `<g shape-rendering="crispEdges"><path d="${cursorPath('W', ox, oy)}" fill="${COLORS.paper}"/><path d="${cursorPath('B', ox, oy)}" fill="${COLORS.ink}"/></g>`;
const letters = `<path d="${Object.values(LETTERS).join('')}" fill="${COLORS.red}" fill-rule="evenodd"/>`;

// Avatar: V branco no vermelho, sem cursor, V descido 0,6 u
const avatar = svg(
  'viewBox="0 0 34 34"',
  `<rect width="34" height="34" fill="${COLORS.red}"/><path d="${LETTERS.V}" fill="${COLORS.paper}" transform="translate(${AVATAR_V_OFFSET.x} ${AVATAR_V_OFFSET.y})"/>`,
);
writeFileSync(out('favicon.svg'), avatar);

const png = (src, size) => sharp(Buffer.from(src), { density: 72 * (size / 34) * 1.01 }).resize(size, size).png().toBuffer();
for (const [name, size] of [['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
  writeFileSync(out(name), await png(avatar, size));
}

// favicon.ico (um PNG 32 × 32 dentro do contêiner ICO)
const p32 = await png(avatar, 32);
const ico = Buffer.alloc(22);
ico.writeUInt16LE(1, 2); ico.writeUInt16LE(1, 4);
ico[6] = 32; ico[7] = 32; ico.writeUInt16LE(1, 10); ico.writeUInt16LE(32, 12);
ico.writeUInt32LE(p32.length, 14); ico.writeUInt32LE(22, 18);
writeFileSync(out('favicon.ico'), Buffer.concat([ico, p32]));

// Cursores do site: o cursor de pixel (2 px por pixel) e o símbolo cursor + V
writeFileSync(out('cursor.svg'), svg('viewBox="0 0 12 19" width="24" height="38"', cursor(0, 0)));
writeFileSync(
  out('cursor-v.svg'),
  svg('viewBox="0 0 31 19" width="62" height="38"', `<path d="${LETTERS.V}" fill="${COLORS.red}" transform="translate(15 0)"/>${cursor(0, 0)}`),
);

// Open Graph 1200 × 630: logo centralizada no papel, trilha de pixels no canto
// A logo cabe inteira no quadrado central de 630 px: o WhatsApp recorta a prévia nesse quadrado.
const S = 4.8;
const lx = (1200 - 111 * S) / 2 + 17 * S;
const ly = (630 - 30 * S) / 2 + 2 * S;
const trail = [0, 1, 2, 3].map((i) => `<rect x="${960 + 60 * i}" y="${570 - 60 * i}" width="60" height="60" fill="${COLORS.pixel}"/>`).join('');
const og = svg(
  'viewBox="0 0 1200 630" width="1200" height="630"',
  `<rect width="1200" height="630" fill="${COLORS.paper}"/>${trail}<g transform="translate(${lx} ${ly}) scale(${S})">${letters}${cursor(-15, 0)}<path d="${SOLUTIONS}" fill="${COLORS.ink}"/></g>`,
);
writeFileSync(out('og-v2.png'), await sharp(Buffer.from(og)).png({ compressionLevel: 9, palette: true }).toBuffer());

writeFileSync(
  out('manifest.webmanifest'),
  JSON.stringify({
    name: 'Vetor Solutions',
    short_name: 'Vetor',
    lang: 'pt-BR',
    start_url: '/',
    display: 'standalone',
    background_color: COLORS.paper,
    theme_color: COLORS.red,
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }, null, 2),
);
console.log('Assets gerados em public/.');
