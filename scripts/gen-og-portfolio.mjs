// Gera a prévia grande da página /portfolio/: public/og-portfolio-v1.jpg (1200 × 630).
// Ao trocar a arte, use NOME NOVO (og-portfolio-v2.jpg etc.): o WhatsApp guarda a imagem antiga em cache.
// Uso: node scripts/gen-og-portfolio.mjs
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { COLORS, LETTERS, SOLUTIONS, cursorPath } from '../src/lib/logo.ts';

const W = 1200, H = 630, FW = 224, FH = 280, GAP = 20; // três capas 4:5 lado a lado, à esquerda
const capas = ['cardapio-web-hallum', 'loja-cafe-diferreira', 'convite-interativo'];
const x0 = 56, y0 = 96;
const tx = x0 + 3 * FW + 2 * GAP + 64, larg = W - tx - 56;
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const logoS = 1.6;
const logo = `<g transform="translate(${tx + 15 * logoS} ${H - 92}) scale(${logoS})">
<path d="${Object.values(LETTERS).join('')}" fill="${COLORS.red}" fill-rule="evenodd"/>
<g shape-rendering="crispEdges"><path d="${cursorPath('W', -15, 0)}" fill="${COLORS.paper}"/><path d="${cursorPath('B', -15, 0)}" fill="${COLORS.ink}"/></g>
<path d="${SOLUTIONS}" fill="${COLORS.ink}"/></g>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<rect width="${W}" height="${H}" fill="${COLORS.paper}"/>
<rect x="${tx}" y="96" width="14" height="14" fill="${COLORS.red}"/>
<text x="${tx + 26}" y="110" font-family="Inter" font-weight="600" font-size="20" letter-spacing="3.4" fill="${COLORS.ink}">PORTFÓLIO</text>
<text x="${tx}" y="190" font-family="Inter" font-weight="700" font-size="52" fill="${COLORS.ink}">Se dá para</text>
<text x="${tx}" y="248" font-family="Inter" font-weight="700" font-size="52" fill="${COLORS.ink}">imaginar,</text>
<text x="${tx}" y="306" font-family="Inter" font-weight="700" font-size="52" fill="${COLORS.red}">a gente faz.</text>
<text x="${tx}" y="372" font-family="Inter" font-weight="500" font-size="24" fill="${COLORS.graphite}">Sites, cardápios web,</text>
<text x="${tx}" y="404" font-family="Inter" font-weight="500" font-size="24" fill="${COLORS.graphite}">aplicativos, convites e jogos.</text>
${logo}
<text x="${W - 56}" y="${H - 64}" text-anchor="end" font-family="Inter" font-weight="500" font-size="20" fill="${COLORS.graphite}">vetorsolutions.dev.br</text>
<rect x="0" y="${H - 8}" width="${W}" height="8" fill="${COLORS.red}"/>
</svg>`;

const camadas = [];
for (const [i, slug] of capas.entries()) {
  const arq = new URL(`../public/portfolio/${slug}.jpg`, import.meta.url);
  const foto = await sharp(arq.pathname.replace(/^\/([A-Za-z]:)/, '$1')).resize(FW, FH, { fit: 'cover' }).toBuffer();
  camadas.push({ input: foto, left: x0 + i * (FW + GAP), top: y0 + (i % 2 ? 40 : 0) });
}
const out = await sharp(Buffer.from(svg)).composite(camadas).flatten({ background: COLORS.paper }).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
writeFileSync(new URL('../public/og-portfolio-v1.jpg', import.meta.url), out);
console.log(`og-portfolio-v1.jpg: ${(out.length / 1024).toFixed(0)} KB`);
