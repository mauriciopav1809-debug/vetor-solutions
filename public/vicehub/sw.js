/* Vice Hub virou Sunset 06 (/sunset06/). Este service worker só se desfaz e leva quem abriu o endereço antigo ao novo. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) await caches.delete(k);
    await self.registration.unregister();
    for (const c of await self.clients.matchAll({ type: "window" })) c.navigate("/sunset06/" + (c.url.split("#")[1] ? "#" + c.url.split("#")[1] : ""));
  })());
});
