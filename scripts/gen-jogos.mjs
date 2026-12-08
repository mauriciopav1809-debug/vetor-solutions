// Gera, para cada jogo em public/jogos/<slug>/: index.html, manifest, service worker, ícones e a imagem de compartilhamento.
// Uso: node scripts/gen-jogos.mjs  (só é preciso rodar de novo se título, descrição ou arte do ícone mudarem)
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';

const SITE = 'https://vetorsolutions.dev.br';
const out = (slug, f) => new URL(`../public/jogos/${slug}/${f}`, import.meta.url);

const windows = (x, y, n) => Array.from({ length: n }, (_, i) => `<rect x="${x + 22 + i * 36}" y="${y + 15}" width="13" height="22" rx="2" fill="#FFE8BE" opacity="${i % 3 === 1 ? 0.25 : 0.9}"/>`).join('');
const jogos = [
  {
    slug: 'prumo', nome: 'Prumo', tema: '#151A31', fundo: '#151A31', acento: '#FFB86B',
    titulo: 'Prumo · jogo de empilhar andares | Vetor Solutions',
    descricao: 'Erga um prédio andar por andar: um toque solta a laje, e o que sobrar para fora é cortado. Jogo de navegador com ranking online, feito pela Vetor Solutions.',
    ogTitulo: 'Prumo: erga o prédio andar por andar', ogDesc: 'Um toque solta a laje. Quantos andares você empilha no prumo?',
    linhas: ['Erga o prédio andar por andar.', 'Solte cada laje no prumo.'],
    arte: `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151A31"/><stop offset="1" stop-color="#3A2A41"/></linearGradient></defs>
<rect width="512" height="512" fill="url(#g)"/>
<circle cx="392" cy="112" r="30" fill="#EDE7DA"/><circle cx="120" cy="92" r="3" fill="#F2EEE6" opacity=".7"/><circle cx="212" cy="58" r="2" fill="#F2EEE6" opacity=".5"/><circle cx="296" cy="150" r="2.5" fill="#F2EEE6" opacity=".5"/><circle cx="82" cy="190" r="2" fill="#F2EEE6" opacity=".6"/>
<rect y="436" width="512" height="76" fill="#0A0B12"/>
<rect x="112" y="384" width="288" height="52" rx="7" fill="#4A3B57"/>${windows(112, 384, 7)}
<rect x="112" y="330" width="288" height="52" rx="7" fill="#7D555A"/>${windows(112, 330, 7)}
<rect x="130" y="276" width="270" height="52" rx="7" fill="#B6775A"/>${windows(130, 276, 6)}
<rect x="130" y="222" width="252" height="52" rx="7" fill="#DC9A5E"/>${windows(130, 222, 6)}
<path d="M296 0V150" stroke="#F2EEE6" stroke-opacity=".3" stroke-width="2"/>
<rect x="170" y="150" width="252" height="52" rx="7" fill="#FFB86B"/>`,
  },
  {
    slug: 'coral', nome: 'Coral', tema: '#0D1213', fundo: '#0D1213', acento: '#FF7A6B',
    titulo: 'Coral · jogo da cobrinha | Vetor Solutions',
    descricao: 'Conduza uma cobra-coral pelo tabuleiro: colha os ovos, cresça e pegue o ratinho antes que ele fuja, sem bater na borda nem no próprio corpo. Jogo de navegador com ranking online, feito pela Vetor Solutions.',
    ogTitulo: 'Coral: a cobrinha que caça um ratinho', ogDesc: 'Colha os ovos, cresça e pegue o ratinho antes que ele fuja.',
    linhas: ['Conduza a cobra-coral, colha os ovos', 'e não deixe o ratinho escapar.'],
    extraCss: `.vj-start{justify-content:flex-start}.vj-extra.co-mode{margin-top:auto;margin-bottom:20px;display:flex;flex-direction:column;align-items:center;gap:12px;cursor:default}
.co-seg{display:flex;gap:4px;padding:4px;border-radius:26px;background:rgba(242,238,230,.07);box-shadow:inset 0 0 0 1px rgba(242,238,230,.12);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.co-seg button{min-width:96px;height:44px;padding:0 20px;border-radius:22px;font-size:14px;font-weight:500;letter-spacing:.05em;color:rgba(242,238,230,.72);transition:background .25s var(--ease),color .25s,transform .22s var(--spring)}
.co-seg button:active{transform:scale(.95)}
.co-seg button[aria-checked="true"]{background:var(--bone);color:#14161C;box-shadow:0 4px 14px rgba(0,0,0,.3)}
.co-note{font-size:11px;font-weight:500;letter-spacing:.16em;white-space:nowrap;text-transform:uppercase;color:rgba(242,238,230,.7);text-shadow:0 1px 12px rgba(6,12,11,.8);text-align:center}`,
    arte: (() => {
      const d = 'M150 408H282Q346 408 346 344V312Q346 248 282 248H230Q166 248 166 184V168Q166 112 222 112H330';
      return `<rect width="512" height="512" fill="#1C2927"/>
${Array.from({ length: 49 }, (_, i) => `<circle cx="${64 + (i % 7) * 64}" cy="${64 + Math.floor(i / 7) * 64}" r="3" fill="#F2EEE6" opacity=".1"/>`).join('')}
<path d="${d}" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="56" stroke-linecap="round" transform="translate(0 8)"/>
<path d="${d}" fill="none" stroke="#E2463C" stroke-width="56" stroke-linecap="round"/>
<path d="${d}" fill="none" stroke="#F3E6B3" stroke-width="56" stroke-dasharray="84 84" stroke-dashoffset="-40"/>
<path d="${d}" fill="none" stroke="#0B0B0E" stroke-width="56" stroke-dasharray="56 112" stroke-dashoffset="-54"/>
<ellipse cx="338" cy="112" rx="40" ry="33" fill="#0B0B0E"/><circle cx="348" cy="94" r="7.5" fill="#F2EEE6"/><circle cx="348" cy="130" r="7.5" fill="#F2EEE6"/><circle cx="351" cy="94" r="3.5" fill="#0B0B0E"/><circle cx="351" cy="130" r="3.5" fill="#0B0B0E"/>
<ellipse cx="416" cy="304" rx="17" ry="23" fill="#F2EEE6" transform="rotate(-14 416 304)"/>`;
    })(),
  },
  {
    slug: 'abducao', nome: 'Abdução', tema: '#090D1C', fundo: '#090D1C', acento: '#B9F58C',
    titulo: 'Abdução · jogo do disco voador | Vetor Solutions',
    descricao: 'Pilote um disco voador com um toque por impulso e passe pelos vãos entre os pilares de pedra. Escolha o piloto: ET de Varginha, Chupa-cabra, Saci, Curupira ou Lobisomem. Jogo de navegador com ranking online, feito pela Vetor Solutions.',
    ogTitulo: 'Abdução: pilote o disco voador', ogDesc: 'Um toque, um impulso. Por quantos vãos o seu disco passa?',
    linhas: ['Um toque dá impulso ao disco.', 'Passe pelos vãos sem encostar na pedra.'],
    extraCss: `.vj-start{justify-content:flex-start}.vj-extra.ab-pick{margin-top:auto;margin-bottom:22px;display:flex;flex-direction:column;align-items:center;gap:14px;cursor:default}
.ab-name{font-size:11px;font-weight:500;letter-spacing:.3em;text-transform:uppercase;text-shadow:0 1px 12px rgba(8,9,14,.8)}
.ab-name b{font-weight:600;color:var(--accent)}
.ab-row{display:flex;gap:10px;padding:7px;border-radius:30px;background:rgba(242,238,230,.06);box-shadow:inset 0 0 0 1px rgba(242,238,230,.1);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.ab-row button{width:48px;height:48px;border-radius:24px;opacity:.8;filter:saturate(.55);transition:transform .3s var(--spring),opacity .2s,box-shadow .2s}
.ab-row button[aria-checked="true"]{opacity:1;filter:none;transform:scale(1.08);box-shadow:0 0 0 2px var(--accent),0 0 18px rgba(185,245,140,.35)}
.ab-row canvas{display:block;width:100%;height:100%;border-radius:50%}
.ab-row{gap:8px}
@media (max-width:350px){.ab-row button{width:44px;height:44px}.ab-row{gap:6px;padding:6px}}`,
    arte: `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090D1C"/><stop offset="1" stop-color="#22234A"/></linearGradient>
<linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9F58C" stop-opacity=".55"/><stop offset="1" stop-color="#B9F58C" stop-opacity=".04"/></linearGradient>
<linearGradient id="d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E4E6EE"/><stop offset=".5" stop-color="#A8AEC2"/><stop offset="1" stop-color="#5E6480"/></linearGradient></defs>
<rect width="512" height="512" fill="url(#g)"/>
<circle cx="96" cy="96" r="3" fill="#F2EEE6" opacity=".7"/><circle cx="410" cy="70" r="2.5" fill="#F2EEE6" opacity=".6"/><circle cx="440" cy="190" r="2" fill="#F2EEE6" opacity=".5"/><circle cx="70" cy="230" r="2" fill="#F2EEE6" opacity=".5"/><circle cx="180" cy="52" r="2" fill="#F2EEE6" opacity=".4"/>
<path d="M0 452Q130 404 256 440T512 420V512H0Z" fill="#11142B"/>
<path d="M214 214H298L392 470H120Z" fill="url(#b)"/>
<path d="M186 176A70 70 0 0 1 326 176Z" fill="#96D7CD" fill-opacity=".28" stroke="#F2EEE6" stroke-opacity=".6" stroke-width="4"/>
<ellipse cx="256" cy="150" rx="30" ry="26" fill="#8A583C"/><ellipse cx="244" cy="150" rx="8" ry="11" fill="#D62828" transform="rotate(20 244 150)"/><ellipse cx="268" cy="150" rx="8" ry="11" fill="#D62828" transform="rotate(-20 268 150)"/>
<ellipse cx="256" cy="196" rx="136" ry="40" fill="url(#d)"/><ellipse cx="256" cy="182" rx="112" ry="11" fill="#fff" opacity=".45"/>
${[-2, -1, 0, 1, 2].map(i => `<circle cx="${256 + i * 48}" cy="${208 - Math.abs(i) * 4}" r="9" fill="${i % 2 ? '#20243F' : '#B9F58C'}"/>`).join('')}`,
  },
];

const html = j => `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<title>${j.titulo}</title>
<meta name="description" content="${j.descricao}">
<link rel="canonical" href="${SITE}/jogos/${j.slug}/">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Vetor Solutions">
<meta property="og:title" content="${j.ogTitulo}">
<meta property="og:description" content="${j.ogDesc}">
<meta property="og:url" content="${SITE}/jogos/${j.slug}/">
<meta property="og:image" content="${SITE}/jogos/${j.slug}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${j.tema}">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="${j.nome}">
<meta name="format-detection" content="telephone=no">
<link rel="manifest" href="./manifest.webmanifest">
<link rel="icon" type="image/svg+xml" href="./icon.svg">
<link rel="apple-touch-icon" href="./icon-180.png">
<link rel="preload" href="../comum/outfit-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../comum/vj.css">${j.extraCss ? `\n<style>\n${j.extraCss}\n</style>` : ''}
</head>
<body>
<noscript>Este jogo precisa de JavaScript para funcionar.</noscript>
<script src="../comum/vj.js"></script>
<script src="./game.js"></script>
</body>
</html>
`;

const sw = j => `/* ${j.nome}: guarda uma cópia dos arquivos para o jogo abrir sem rede. A rede vem sempre primeiro. */
const C = 'vj-${j.slug}-v1';
const ARQ = ['./', './game.js', './icon.svg', '../comum/vj.js', '../comum/vj.css', '../comum/outfit-latin-wght-normal.woff2'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(ARQ)).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('vj-${j.slug}-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r, { ignoreSearch: true })));
});
`;

for (const j of jogos) {
  writeFileSync(out(j.slug, 'index.html'), html(j));
  writeFileSync(out(j.slug, 'sw.js'), sw(j));
  writeFileSync(out(j.slug, 'manifest.webmanifest'), JSON.stringify({
    name: j.nome, short_name: j.nome, description: j.ogDesc, lang: 'pt-BR', start_url: './', scope: './',
    display: 'standalone', display_override: ['fullscreen', 'standalone'], orientation: 'portrait',
    background_color: j.fundo, theme_color: j.tema,
    icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }],
  }, null, 2) + '\n');
  const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${j.arte}</svg>`;
  writeFileSync(out(j.slug, 'icon.svg'), icon + '\n');
  for (const s of [180, 192, 512]) writeFileSync(out(j.slug, `icon-${s}.png`), await sharp(Buffer.from(icon), { density: 72 * s / 512 * 1.01 }).resize(s, s).png().toBuffer());
  // imagem de compartilhamento 1200 × 630 (o texto usa Segoe UI Light, a fonte leve disponível na máquina que gera)
  const art = j.arte.replace(/id="(\w)"/g, 'id="a$1"').replace(/url\(#(\w)\)/g, 'url(#a$1)');
  const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#0E1016"/>
<defs><clipPath id="cl"><rect width="512" height="512" rx="112"/></clipPath></defs>
<g transform="translate(700 75) scale(.9375)" clip-path="url(#cl)">${art}</g>
<text x="80" y="150" font-family="Segoe UI" font-weight="600" font-size="22" letter-spacing="8" fill="#F2EEE6">VETOR JOGOS</text>
<text x="72" y="318" font-family="Segoe UI" font-weight="200" font-size="150" fill="#F2EEE6">${j.nome}</text>
<text x="80" y="392" font-family="Segoe UI" font-weight="400" font-size="30" fill="#F2EEE6">${j.linhas[0]}</text>
<text x="80" y="434" font-family="Segoe UI" font-weight="400" font-size="30" fill="#F2EEE6">${j.linhas[1]}</text>
<rect x="80" y="500" width="56" height="4" rx="2" fill="${j.acento}"/>
<text x="80" y="548" font-family="Segoe UI" font-weight="400" font-size="24" fill="#B9B4AA">vetorsolutions.dev.br/jogos/${j.slug}</text>
</svg>`;
  writeFileSync(out(j.slug, 'og.png'), await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toBuffer());
  console.log('ok', j.slug);
}
