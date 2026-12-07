const CACHE_PREFIX = 'mr-portfolio:' + self.registration.scope + ':';
const CACHE = CACHE_PREFIX + 'v13';
const HOME = new URL('./', self.registration.scope).href;
const INDEX = new URL('index.html', HOME).href;
const OFFLINE_FILES = [
  HOME,
  'pwa.js',
  'manifest.webmanifest',
  'assets/app-192.png',
  'assets/app-512.png',
  'assets/hero-name-bold.woff',
  'assets/urdu-name.woff',
  'assets/hero-studio-poster.webp',
  'assets/mirza-rameez-logo-transparent.webp',
  'assets/chaskabox-live.webp',
  'assets/bandagi.webp'
].map(path => new URL(path, HOME).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => {
    return cache.addAll(OFFLINE_FILES.map(url => new Request(url, { cache: 'reload' })));
  }));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('Range')) return;

  if (request.mode === 'navigate' && [HOME, INDEX].includes(request.url.split('?')[0])) {
    event.respondWith((async () => {
      try {
        return await fetch(request, { cache: 'no-cache' });
      } catch {
        const cache = await caches.open(CACHE);
        return await cache.match(HOME) ?? Response.error();
      }
    })());
    return;
  }

  if (OFFLINE_FILES.includes(request.url)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return await cache.match(request) ?? fetch(request);
    })());
  }
});
