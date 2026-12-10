// Gera a imagem da prévia (WhatsApp, Instagram etc.) e o contato .vcf do cartão de contato (/cartao/).
// Uso: node scripts/gen-cartao.mjs  (rodar de novo só se mudar telefone, Instagram, site ou a logo)
// O QR code (public/cartao/qr.svg) é fixo: aponta para https://vetorsolutions.dev.br/cartao/?o=qr
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { COLORS, LETTERS, SOLUTIONS, cursorPath } from '../src/lib/logo.ts';
import { iconPath } from '../src/lib/pixel-icons.ts';
import { empresa } from '../src/content/site.ts';

const dir = new URL('../public/cartao/', import.meta.url);
mkdirSync(dir, { recursive: true });
const out = (f) => new URL(f, dir);

const site = empresa.url.replace(/^https:\/\//, '');
const cursor = (ox, oy) =>
  `<g shape-rendering="crispEdges"><path d="${cursorPath('W', ox, oy)}" fill="${COLORS.paper}"/><path d="${cursorPath('B', ox, oy)}" fill="${COLORS.ink}"/></g>`;
const letters = `<path d="${Object.values(LETTERS).join('')}" fill="${COLORS.red}" fill-rule="evenodd"/>`;
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ---------- Open Graph 1200 × 630 ----------
// Papel em cima com a logo no centro (cabe no quadrado central de 630 px, que é o que o WhatsApp mostra
// quando a prévia sai pequena) e uma faixa preta embaixo com os três contatos.
const W = 1200, H = 630, BAND = 214;
const S = 4.6; // escala da logo (111 u de largura com o cursor)
const lx = (W - 111 * S) / 2 + 15 * S;
const ly = 150;
const trail = [0, 1, 2, 3].map((i) => `<rect x="${1140 - 60 * i}" y="${60 * i}" width="60" height="60" fill="${COLORS.pixel}"/>`).join('')
  + [0, 1, 2].map((i) => `<rect x="${60 * i}" y="${H - BAND - 60 - 60 * i}" width="60" height="60" fill="${COLORS.pixel}"/>`).join('');

const contatos = [
  { icone: 'whatsapp', rotulo: 'WHATSAPP', valor: empresa.whatsappExibicao },
  { icone: 'instagram', rotulo: 'INSTAGRAM', valor: `@${empresa.instagram}` },
  { icone: 'site', rotulo: 'SITE', valor: site },
];
const colW = W / 3;
const bandY = H - BAND;
const cols = contatos.map((c, i) => {
  const x0 = colW * i + 44;
  const ip = 3; // 3 px por pixel do ícone (48 px)
  return `<g transform="translate(${x0} ${bandY + 62}) scale(${ip})" shape-rendering="crispEdges"><path d="${iconPath(c.icone)}" fill="${COLORS.red}"/></g>
<text x="${x0}" y="${bandY + 150}" font-family="Inter" font-weight="600" font-size="15" letter-spacing="2.6" fill="#B8B8B8">${c.rotulo}</text>
<text x="${x0}" y="${bandY + 186}" font-family="Inter" font-weight="600" font-size="32" fill="${COLORS.paper}">${esc(c.valor)}</text>`;
}).join('');
const divisores = [1, 2].map((i) => `<rect x="${colW * i}" y="${bandY + 48}" width="2" height="${BAND - 96}" fill="#3A3A3A"/>`).join('');

const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<rect width="${W}" height="${H}" fill="${COLORS.paper}"/>${trail}
<g transform="translate(${W / 2 - 149} 84)"><rect width="14" height="14" fill="${COLORS.red}" y="-12"/><text x="26" y="1" font-family="Inter" font-weight="600" font-size="20" letter-spacing="3.4" fill="${COLORS.ink}">CARTÃO DE CONTATO</text></g>
<g transform="translate(${lx} ${ly}) scale(${S})">${letters}${cursor(-15, 0)}<path d="${SOLUTIONS}" fill="${COLORS.ink}"/></g>
<text x="${W / 2}" y="${ly + 30 * S + 48}" text-anchor="middle" font-family="Inter" font-weight="500" font-size="24" fill="${COLORS.graphite}">Design, convites, cardápios, sites e Starlink · ${esc(empresa.cidade)}, ${empresa.uf}</text>
<rect y="${bandY - 8}" width="${W}" height="8" fill="${COLORS.red}"/>
<rect y="${bandY}" width="${W}" height="${BAND}" fill="${COLORS.ink}"/>${divisores}${cols}
</svg>`;
writeFileSync(out('og.png'), await sharp(Buffer.from(og)).png({ compressionLevel: 9, palette: true }).toBuffer());

// ---------- contato para salvar no celular (vCard 3.0) ----------
const foto = readFileSync(new URL('../public/icon-512.png', import.meta.url));
const fotoB64 = (await sharp(foto).resize(256, 256).png().toBuffer()).toString('base64');
const fold = (line) => line.match(/.{1,74}/g).join('\r\n ');
const tel = `+${empresa.whatsapp.slice(0, 2)} ${empresa.whatsapp.slice(2, 4)} ${empresa.whatsapp.slice(4, 9)}-${empresa.whatsapp.slice(9)}`;
const vcf = [
  'BEGIN:VCARD',
  'VERSION:3.0',
  `N:;${empresa.nome};;;`,
  `FN:${empresa.nome}`,
  `ORG:${empresa.nome}`,
  'TITLE:Design\\, convites\\, cardápios\\, sites e Starlink',
  `TEL;TYPE=CELL,VOICE:${tel}`,
  `URL:${empresa.url}/`,
  `item1.URL:https://www.instagram.com/${empresa.instagram}/`,
  'item1.X-ABLabel:Instagram',
  `X-SOCIALPROFILE;TYPE=instagram:https://www.instagram.com/${empresa.instagram}/`,
  `ADR;TYPE=WORK:;;;${empresa.cidade};${empresa.uf};;Brasil`,
  `NOTE:${empresa.slogan} WhatsApp ${empresa.whatsappExibicao} · Instagram @${empresa.instagram}`,
  fold(`PHOTO;ENCODING=b;TYPE=PNG:${fotoB64}`),
  'END:VCARD',
].join('\r\n') + '\r\n';
writeFileSync(out('vetor-solutions.vcf'), vcf);

console.log('Cartão gerado em public/cartao/.');
