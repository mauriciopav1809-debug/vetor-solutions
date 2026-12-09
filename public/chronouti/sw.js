// ChronoUTI: funciona sem internet depois da primeira visita.
const C = 'chronouti-v1';
const CORE = ['./', '/fonts/silkscreen-latin-400-normal.woff2', '/fonts/silkscreen-latin-700-normal.woff2', '/fonts/inter-latin-wght-normal.woff2', '/favicon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('chronouti-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    // Página: rede primeiro (pega atualizações), cópia guardada se estiver sem internet.
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(C).then(c => c.put('./', cp)); return res; }).catch(() => caches.match('./')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r)));
});
