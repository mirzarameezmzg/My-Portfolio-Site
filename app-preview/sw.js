// Retire the former preview shell after it has a working migration screen.
const BASE = self.registration.scope;
const CACHE = 'mr-portfolio-migration:' + BASE;
const legacyPrefix = 'mr-portfolio:' + BASE + ':';
const icon = new URL('assets/app-192.png', BASE).href;
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([BASE, icon].map(url => new Request(url, {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith(legacyPrefix)) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.href === icon || (event.request.mode === 'navigate' &&
      [BASE, new URL('index.html', BASE).href].includes(url.origin + url.pathname))) {
    event.respondWith((async () => {
      try {
        const response = await fetch(event.request);
        if (response.ok) return response;
      } catch { /* Use the cached migration message offline. */ }
      const cache = await caches.open(CACHE);
      return await cache.match(url.href === icon ? icon : BASE) ?? Response.error();
    })());
  }
});
