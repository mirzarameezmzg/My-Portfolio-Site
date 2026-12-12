const RELEASE = '2026-12-12.staging.1';
const BASE = self.registration.scope;
const PREFIX = 'mr-portfolio-root:' + BASE + ':';
const CACHE = PREFIX + RELEASE;
const INDEX = new URL('index.html', BASE).href;
const releaseMarker = '<meta name="pwa-release" content="' + RELEASE + '">';
const assets = new Set([
  'manifest.webmanifest','pwa.css','pwa.mjs',
  'app-preview/assets/app-192.png','app-preview/assets/app-512.png',
  'assistant/icon.svg','assistant/launcher.mjs','assistant/client.mjs',
  'assistant/knowledge.mjs','assistant/privacy.mjs','assistant/whatsapp.mjs',
  'assets/hero-name-bold.woff','assets/urdu-name.woff','assets/hero-studio-poster.webp',
  'assets/mirza-rameez-logo-transparent.webp','assets/chaskabox-live.webp','assets/bandagi.webp'
].map(path => new URL(path, BASE).href));

async function currentShell(response) {
  return response.ok && response.type !== 'opaque' &&
    (response.headers.get('Content-Type') || '').includes('text/html') &&
    (await response.clone().text()).includes(releaseMarker);
}
async function fetchNavigation(request) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch(request, {cache:'no-cache',signal:controller.signal});
    return {response, matches:await currentShell(response)};
  } finally {
    clearTimeout(timer);
  }
}
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const response = await fetch(BASE, {cache:'reload'});
    if (!(await currentShell(response))) throw new Error('Portfolio release is not ready');
    const cache = await caches.open(CACHE);
    await cache.addAll([...assets].map(url => new Request(url, {cache:'reload'})));
    await cache.put(BASE, response);
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'APPLY_PORTFOLIO_UPDATE') event.waitUntil(self.skipWaiting());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('Range')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate' && [BASE, INDEX].includes(url.origin + url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const {response, matches} = await fetchNavigation(request);
        if (matches) {
          if (!url.search) await cache.put(BASE, response.clone()).catch(() => {});
          return response;
        }
        if (response.status >= 400 && response.status < 500) return response;
      } catch { /* Keep the last matching shell available offline. */ }
      return await cache.match(BASE) ?? new Response('The portfolio is unavailable offline.', {
        status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}
      });
    })());
  } else if (assets.has(url.href)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return await cache.match(request) ?? fetch(request);
    })());
  }
});
