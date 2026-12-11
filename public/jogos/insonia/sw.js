/* Insônia: guarda uma cópia dos arquivos para o jogo abrir sem rede. A rede vem sempre primeiro. */
importScripts('./versao.js'); // a versão mora em versao.js
const C = 'vj-insonia-v' + self.INSONIA_VERSAO;
const ARQ = ['./', './game.js', './sons.js', './noticias.js', './cenarios.js', './versao.js', './style.css', './icon.svg', '/fonts/silkscreen-latin-400-normal.woff2', '/fonts/inter-latin-wght-normal.woff2'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(ARQ)).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('vj-insonia-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // Sempre confere com o servidor (no-cache): assim uma versão nova chega inteira, sem misturar arquivo novo com velho.
  const pede = r.mode === 'navigate' ? r : new Request(r, { cache: 'no-cache' });
  e.respondWith(fetch(pede).then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r, { ignoreSearch: true })));
});
