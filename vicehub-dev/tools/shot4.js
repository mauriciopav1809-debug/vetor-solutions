// Passeio v0.3 (veículos) num iPhone 13. Uso: node tools/shot4.js [URL]
const { chromium, devices } = require('playwright');
const fs = require('fs');
const out = '/tmp/claude-0/s/080689114463/scratchpad/v3-';
const BASE = process.argv[2] || 'http://localhost:8080/';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  await ctx.route('https://gta6.fbritoferreira.com/**', r => r.fulfill({ status: 200, contentType: 'image/jpeg', body: fs.readFileSync('/home/user/vicehub/public/og.jpg') }));
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
  await p.goto(BASE); await p.waitForTimeout(1500);
  await p.click('.tab[data-view="veiculos"]'); await p.waitForTimeout(800);
  await p.screenshot({ path: out + '1.png' });
  await p.click('#vChips .chip >> text=SUVs e picapes'); await p.waitForTimeout(300);
  await p.click('#vSort'); await p.waitForTimeout(300);
  await p.screenshot({ path: out + '2.png' });
  await p.fill('#vq', 'caracara'); await p.waitForTimeout(300);
  await p.click('#vChips .chip >> text=Todos'); await p.waitForTimeout(300);
  await p.screenshot({ path: out + '3.png' });
  await p.click('#vList [data-v="truth-justice-caracara"], #vList .vrow >> nth=0'); await p.waitForTimeout(900);
  await p.screenshot({ path: out + '4.png', fullPage: false });
  await p.evaluate(() => document.querySelector('#vFicha').scrollTo(0, 400)); await p.waitForTimeout(300);
  const pl = await p.$('.vplan summary'); if (pl) { await pl.click(); await p.waitForTimeout(200); }
  await p.screenshot({ path: out + '5.png' });
  await p.evaluate(() => document.querySelector('#vFicha').scrollTo(0, 0));
  await p.click('#vfGaragem'); await p.waitForTimeout(200);
  // um carro de rua com vagas no mapa
  await p.goto(BASE + '#v=bravado-buffalo-07'); await p.waitForTimeout(1500);
  await p.screenshot({ path: out + '6.png' });
  await p.click('#vfMapa'); await p.waitForTimeout(1500);
  await p.screenshot({ path: out + '7.png' });
  // busca do mapa acha veículo
  await p.click('#vBannerX'); await p.fill('#q', 'thrax'); await p.waitForTimeout(400);
  await p.screenshot({ path: out + '8.png' });
  const n = await p.evaluate(() => document.querySelectorAll('#results [data-v]').length);
  console.log('veículos na busca:', n, 'erros:', JSON.stringify(errs));
  await b.close();
})();
