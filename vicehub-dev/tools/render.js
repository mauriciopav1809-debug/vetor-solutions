const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto('file://' + path.resolve(__dirname, 'og.html')); await p.waitForTimeout(400);
  await p.screenshot({ path: path.resolve(__dirname, '../public/og.jpg'), type: 'jpeg', quality: 86 });
  const svg = require('fs').readFileSync(path.resolve(__dirname, '../public/icons/icon.svg'), 'utf8');
  for (const [n, s, pad] of [['icon-192', 192, 0], ['icon-512', 512, 0], ['apple-touch-icon', 180, 0], ['icon-maskable-512', 512, 1]]) {
    const q = await b.newPage({ viewport: { width: s, height: s } });
    const inner = pad ? svg.replace('rx="112"', 'rx="0"').replace('<path', '<g transform="translate(51 51) scale(.8)"><path').replace('</svg>', '').replace(/(<circle[^>]*\/>)\s*$/, '$1</g></svg>') : svg;
    await q.setContent(`<style>html,body{margin:0;background:#0E0C16}</style>${inner.replace('<svg ', `<svg width="${s}" height="${s}" `)}`);
    await q.screenshot({ path: path.resolve(__dirname, `../public/icons/${n}.png`), omitBackground: false });
  }
  await b.close();
})();
