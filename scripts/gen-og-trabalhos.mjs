// Gera a prévia grande (WhatsApp, Instagram etc.) de cada trabalho do portfólio: public/portfolio/og/<slug>.png (1200 × 630).
// Uso: node scripts/gen-og-trabalhos.mjs  (rodar de novo ao incluir ou mudar um trabalho em src/content/site.ts)
// Trabalhos com  og  próprio em site.ts (os jogos, o ChronoUTI) já usam a arte deles e ficam de fora.
// À esquerda vai a foto do trabalho (ou a ilustração em pixel); à direita, categoria, título e descrição.
import { mkdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { COLORS, LETTERS, SOLUTIONS, cursorPath } from '../src/lib/logo.ts';
import { ilustracoes } from '../src/content/ilustracoes.ts';
import { empresa, portfolio, servicos } from '../src/content/site.ts';

const dir = new URL('../public/portfolio/og/', import.meta.url);
mkdirSync(dir, { recursive: true });

const W = 1200, H = 630, ARTE = 504; // 504 × 630 = 4:5, o formato das fotos do portfólio
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const site = empresa.url.replace(/^https:\/\//, '');

// Quebra de linha aproximada pela largura média dos caracteres da Inter.
function linhas(texto, tamanho, largura, max) {
  const cabe = Math.floor(largura / (tamanho * 0.53));
  const out = [];
  let atual = '';
  for (const p of texto.split(/\s+/)) {
    const tenta = atual ? `${atual} ${p}` : p;
    if (tenta.length > cabe && atual) { out.push(atual); atual = p; } else atual = tenta;
  }
  if (atual) out.push(atual);
  if (out.length > max) {
    const resto = out.slice(max - 1).join(' ');
    out.length = max - 1;
    out.push(resto.slice(0, cabe - 1).replace(/[\s,;:.]+\S*$/, '') + '…');
  }
  return out;
}

function pixelArte(nome) {
  const rows = ilustracoes[nome] ?? [];
  const cores = { R: COLORS.red, K: COLORS.ink, W: COLORS.paper, G: COLORS.graphite };
  const s = 25; // 16 × 20 → 400 × 500
  const ox = (ARTE - 16 * s) / 2, oy = (H - 20 * s) / 2;
  let d = '';
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    if (cores[c]) d += `<rect x="${ox + x * s}" y="${oy + y * s}" width="${s}" height="${s}" fill="${cores[c]}"/>`;
  }));
  return `<rect width="${ARTE}" height="${H}" fill="${COLORS.pixel}"/><g shape-rendering="crispEdges">${d}</g>`;
}

const logoS = 1.6;
const logo = `<g transform="translate(${ARTE + 64 + 15 * logoS} ${H - 92}) scale(${logoS})">
<path d="${Object.values(LETTERS).join('')}" fill="${COLORS.red}" fill-rule="evenodd"/>
<g shape-rendering="crispEdges"><path d="${cursorPath('W', -15, 0)}" fill="${COLORS.paper}"/><path d="${cursorPath('B', -15, 0)}" fill="${COLORS.ink}"/></g>
<path d="${SOLUTIONS}" fill="${COLORS.ink}"/></g>`;

let feitos = 0;
for (const p of portfolio) {
  if (p.og) continue;
  const categoria = (servicos.find((s) => s.id === p.categoria)?.titulo ?? (p.categoria === 'jogos' ? 'Jogos' : '')).toUpperCase();
  const tx = ARTE + 64, larg = W - tx - 64;
  const tTam = p.titulo.length > 22 ? 54 : 64;
  const tit = linhas(p.titulo, tTam, larg, 2);
  const desc = linhas(`${p.descricao}.`, 28, larg, 3);
  const ty = 196;
  const titulo = tit.map((l, i) => `<text x="${tx}" y="${ty + i * tTam * 1.1}" font-family="Inter" font-weight="700" font-size="${tTam}" fill="${COLORS.ink}">${esc(l)}</text>`).join('');
  const dy = ty + (tit.length - 1) * tTam * 1.1 + 64;
  const descricao = desc.map((l, i) => `<text x="${tx}" y="${dy + i * 40}" font-family="Inter" font-weight="500" font-size="28" fill="${COLORS.graphite}">${esc(l)}</text>`).join('');
  const trail = [0, 1, 2].map((i) => `<rect x="${W - 48 - 48 * i}" y="${48 * i}" width="48" height="48" fill="${COLORS.pixel}"/>`).join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<rect width="${W}" height="${H}" fill="${COLORS.paper}"/>${trail}
${p.imagem ? '' : pixelArte(p.arte)}
<rect x="${tx}" y="96" width="14" height="14" fill="${COLORS.red}"/>
<text x="${tx + 26}" y="110" font-family="Inter" font-weight="600" font-size="20" letter-spacing="3.4" fill="${COLORS.ink}">${esc(categoria)}</text>
${titulo}${descricao}${logo}
<text x="${W - 64}" y="${H - 64}" text-anchor="end" font-family="Inter" font-weight="500" font-size="20" fill="${COLORS.graphite}">${site}</text>
<rect x="${ARTE}" y="${H - 8}" width="${W - ARTE}" height="8" fill="${COLORS.red}"/>
</svg>`;

  const camadas = [];
  if (p.imagem) {
    const foto = await sharp(new URL(`../public${p.imagem}`, import.meta.url).pathname).resize(ARTE, H, { fit: 'cover' }).toBuffer();
    camadas.push({ input: foto, left: 0, top: 0 });
  }
  const png = await sharp(Buffer.from(svg)).composite(camadas).flatten({ background: COLORS.paper });
  // Foto pede JPEG para ficar leve; ilustração em pixel fica nítida e pequena em PNG de paleta.
  const buf = p.imagem ? await png.jpeg({ quality: 84, mozjpeg: true }).toBuffer() : await png.png({ compressionLevel: 9, palette: true }).toBuffer();
  writeFileSync(new URL(`${p.slug}.${p.imagem ? 'jpg' : 'png'}`, dir), buf);
  feitos++;
}
console.log(`${feitos} prévias geradas em public/portfolio/og/.`);
