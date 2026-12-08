// Gera os ícones PNG e a imagem de compartilhamento do jogo Zero Grau a partir do icon.svg.
// Uso: node scripts/gen-zero-grau.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const dir = fileURLToPath(new URL('../public/jogos/zero-grau/', import.meta.url));
const icon = readFileSync(dir + 'icon.svg', 'utf8');
for (const s of [180, 192, 512]) writeFileSync(dir + `icon-${s}.png`, await sharp(Buffer.from(icon), { density: 72 * s / 512 * 1.01 }).resize(s, s).png().toBuffer());

const miolo = icon.replace(/^[\s\S]*?<rect[^>]*\/>/, '').replace('</svg>', '');
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#12141B"/>
<g transform="translate(700 59)">${miolo}</g>
<text x="80" y="200" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="600" letter-spacing="7" fill="#FFC46B">VETOR JOGOS</text>
<text x="76" y="320" font-family="Segoe UI, Arial, sans-serif" font-size="118" font-weight="700" fill="#F2EEE6">Zero Grau</text>
<text x="80" y="388" font-family="Segoe UI, Arial, sans-serif" font-size="32" fill="#B9B4AA">O restaurante que viaja de</text>
<text x="80" y="432" font-family="Segoe UI, Arial, sans-serif" font-size="32" fill="#B9B4AA">estação em estação.</text>
<text x="80" y="540" font-family="Segoe UI, Arial, sans-serif" font-size="24" letter-spacing="3" fill="#F2EEE6" fill-opacity=".55">vetorsolutions.dev.br/jogos/zero-grau</text>
</svg>`;
writeFileSync(dir + 'og.png', await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toBuffer());
console.log('ok zero-grau');
