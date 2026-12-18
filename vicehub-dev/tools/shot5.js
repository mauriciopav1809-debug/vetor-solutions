// v0.4: veículo sozinho no mapa + tiles nítidos. Uso: node tools/shot5.js [URL]
const { chromium, devices } = require('playwright');
const fs = require('fs');
const out = '/tmp/claude-0/s/080689114463/scratchpad/v4-';
const BASE = process.argv[2] || 'http://localhost:8080/';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  await ctx.route('https://gta6.fbritoferreira.com/**', r => r.fulfill({ status: 200, contentType: 'image/jpeg', body: fs.readFileSync('/home/user/vicehub/public/og.jpg') }));
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
  await p.goto(BASE + '#v=andrew-nodes-thrax'); await p.waitForTimeout(1500);
  await p.click('#vfMapa'); await p.waitForTimeout(2500);
  await p.screenshot({ path: out + '1.png' });
  await p.goto(BASE + '#v=bravado-buffalo-07'); await p.waitForTimeout(1500);
  await p.click('#vfMapa'); await p.waitForTimeout(2000);
  await p.screenshot({ path: out + '2.png' });
  await p.click('.vpin b >> nth=0'); await p.waitForTimeout(1200);
  await p.screenshot({ path: out + '3.png' });
  await p.click('#vBannerX'); await p.waitForTimeout(300);
  await p.evaluate(() => 0);
  await p.goto(BASE); await p.waitForTimeout(1000);
  // zoom alto no centro de Vice City
  await p.evaluate(() => { location.hash = ''; });
  const n = await p.evaluate(() => document.querySelectorAll('.leaflet-tile-pane img').length);
  for (let i = 0; i < 7; i++) { await p.mouse.dblclick(195, 420); await p.waitForTimeout(500); }
  await p.waitForTimeout(2500);
  await p.screenshot({ path: out + '4.png' });
  const gt = await p.evaluate(() => [...document.querySelectorAll('.leaflet-tile-pane img')].filter(i => i.src.includes('gtatown') && i.complete && i.naturalWidth).length);
  console.log('tiles gtatown carregados:', gt, 'erros:', JSON.stringify(errs));
  await b.close();
})();
