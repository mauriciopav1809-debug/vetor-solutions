// Gera as capas do catálogo do WhatsApp (1080 × 1080, JPEG) em public/catalogo/.
// Uso: node scripts/gen-catalogo.mjs  (rode de novo se mudar um item ou a arte)
// As capas são lidas pela planilha do catálogo da Meta; não há página do site apontando para elas.
import { mkdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { COLORS, LETTERS, SOLUTIONS, cursorPath } from '../src/lib/logo.ts';
import { ilustracoes } from '../src/content/ilustracoes.ts';

// Desenhos extras, só do catálogo (mesma grade 16 × 20 das ilustrações do portfólio)
const extras = {
  cardapio: [
    '................', '..KKKKKKKKKKKK..', '..KWWWWWWWWWWK..', '..KWWRRRRRRWWK..', '..KWWWWWWWWWWK..',
    '..KWWWWWWWWWWK..', '..KWGGGGGGGGWK..', '..KWWWWWWWWWWK..', '..KWWGGGGGGWWK..', '..KWWWWWWWWWWK..',
    '..KWWWWWWWWWWK..', '..KWGGGGGGGGWK..', '..KWWWWWWWWWWK..', '..KWWGGGGGGWWK..', '..KWWWWWWWWWWK..',
    '..KWWWWRRWWWWK..', '..KWWWWWWWWWWK..', '..KKKKKKKKKKKK..', '................', '................',
  ],
  figurinha: [
    '................', '................', '................', '.KKKKKKKKKKKKKK.', '.KWWWWWWWWWWWWK.',
    '.KWWWWWWWWWWWWK.', '.KWWWKWWWWKWWWK.', '.KWWWKWWWWKWWWK.', '.KWWWWWWWWWWWWK.', '.KWWRWWWWWWRWWK.',
    '.KWWWRRRRRRWWWK.', '.KWWWWWWWWWWWWK.', '.KWWWWWWWWWWWWK.', '.KKKWWKKKKKKKKK.', '...KWK..........',
    '...KK...........', '...K............', '................', '................', '................',
  ],
  starlink: [
    '................', '...........RR...', '...........RR...', '................', '..........G.....',
    '.........G......', '........G.......', '................', '..KKKKKKKKKKKK..', '..KWWWWWWWWWWK..',
    '..KWWWWWWWWWWK..', '..KWWWWWWWWWWK..', '..KWWWWWWWWWWK..', '..KWWWWWWWWWWK..', '..KKKKKKKKKKKK..',
    '.......KK.......', '.......KK.......', '.....KKKKKK.....', '................', '................',
  ],
};
const artes = { ...ilustracoes, ...extras };

// id do item na planilha → arte e título curto da capa
export const capas = [
  { id: 'logomarca', arte: 'logomarca', titulo: 'Logomarca' },
  { id: 'identidade-visual', arte: 'manual', titulo: 'Identidade visual' },
  { id: 'cartao-de-visitas', arte: 'cartao', titulo: 'Cartão de visitas' },
  { id: 'convite-de-casamento', arte: 'convite', titulo: 'Convite de casamento' },
  { id: 'cardapio-de-evento', arte: 'cardapio', titulo: 'Cardápio de evento' },
  { id: 'figurinhas-whatsapp', arte: 'figurinha', titulo: 'Figurinhas de WhatsApp' },
  { id: 'site-para-negocios', arte: 'site', titulo: 'Site para negócios' },
  { id: 'aluguel-starlink-mini', arte: 'starlink', titulo: 'Aluguel de Starlink Mini' },
];

const cor = { R: COLORS.red, K: COLORS.ink, W: COLORS.paper, G: COLORS.graphite };
const pixels = (grade, ox, oy, s) =>
  grade.flatMap((linha, y) => [...linha].map((c, x) => (cor[c] ? `<rect x="${ox + x * s}" y="${oy + y * s}" width="${s}" height="${s}" fill="${cor[c]}"/>` : ''))).join('');

// Logo: cursor + VETOR + SOLUTIONS, na geometria oficial (unidade u)
const logo = (x, y, u) =>
  `<g transform="translate(${x + 15 * u} ${y}) scale(${u})" shape-rendering="crispEdges">` +
  `<path d="${cursorPath('W')}" fill="${COLORS.paper}"/><path d="${cursorPath('B')}" fill="${COLORS.ink}"/>` +
  `<path d="${Object.values(LETTERS).join('')}" fill="${COLORS.red}" fill-rule="evenodd"/>` +
  `<path d="${SOLUTIONS}" fill="${COLORS.ink}"/></g>`;

const S = 1080;
const capa = ({ arte, titulo }) => {
  const s = 26; // tamanho do pixel da ilustração
  const w = 16 * s, h = 20 * s;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">
  <rect width="${S}" height="${S}" fill="${COLORS.pixel}"/>
  ${logo(72, 72, 3)}
  <g shape-rendering="crispEdges">${pixels(artes[arte], (S - w) / 2, 190, s)}</g>
  <rect y="780" width="${S}" height="300" fill="${COLORS.paper}"/>
  <rect x="90" y="836" width="72" height="12" fill="${COLORS.red}"/>
  <text x="90" y="930" font-family="Inter" font-weight="700" font-size="64" letter-spacing="-1.5" fill="${COLORS.ink}">${titulo}</text>
  <text x="90" y="990" font-family="Inter" font-weight="400" font-size="30" fill="${COLORS.graphite}">Três Corações, MG · vetorsolutions.dev.br</text>
</svg>`;
};

const dir = new URL('../public/catalogo/', import.meta.url);
mkdirSync(dir, { recursive: true });
for (const c of capas) {
  const jpg = await sharp(Buffer.from(capa(c))).jpeg({ quality: 88, mozjpeg: true }).toBuffer();
  writeFileSync(new URL(`${c.id}.jpg`, dir), jpg);
  console.log(c.id, Math.round(jpg.length / 1024), 'KB');
}
