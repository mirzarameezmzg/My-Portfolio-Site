const RELEASE = '2026-12-19.portfolio.14';
const BASE = self.registration.scope;
const PREFIX = 'mr-portfolio-root:' + BASE + ':';
const CACHE = PREFIX + RELEASE;
const INDEX = new URL('index.html', BASE).href;
const pages = new Set(['work.html','samples.html','resume.html','privacy.html'].map(path => new URL(path, BASE).href));
const cleanPages = new Map([...pages].map(url => [url.slice(0, -5), url]));
const releaseMarker = '<meta name="pwa-release" content="' + RELEASE + '">';
const assets = new Set([
  'manifest.webmanifest','pwa.css','pwa.mjs','professional.css','samples/inventory-demo.csv',
  'favicon.png','assets/mirza-rameez-profile.webp','downloads/Mirza-Rameez-CV.pdf','assets/bandagi-outro-still.webp',
  'app-preview/assets/app-192.png','app-preview/assets/app-512.png',
  'assistant/icon.svg','assistant/launcher.mjs','assistant/client.mjs',
  'assistant/knowledge.mjs','assistant/details.mjs','assistant/audio-clips.mjs','assistant/voice.mjs','assistant/privacy.mjs','assistant/whatsapp.mjs',
  'assets/hero-name-bold.woff','assets/urdu-name.woff','assets/hero-studio-poster.webp','assets/hero-desktop-unified-20261215.webp',
  'assets/mirza-rameez-logo-transparent.webp','assets/chaskabox-live.webp','assets/bandagi.webp',
  'assistant/audio/en-about-expertise.mp3',
  'assistant/audio/en-assistant-identity.mp3',
  'assistant/audio/en-automation-research.mp3',
  'assistant/audio/en-automation.mp3',
  'assistant/audio/en-bandagi-design.mp3',
  'assistant/audio/en-bandagi.mp3',
  'assistant/audio/en-bio-cv.mp3',
  'assistant/audio/en-bio.mp3',
  'assistant/audio/en-chaskabox-catalogue.mp3',
  'assistant/audio/en-chaskabox-contribution.mp3',
  'assistant/audio/en-chaskabox-metrics.mp3',
  'assistant/audio/en-chaskabox-search.mp3',
  'assistant/audio/en-chaskabox.mp3',
  'assistant/audio/en-clarify.mp3',
  'assistant/audio/en-contact.mp3',
  'assistant/audio/en-documentation-data.mp3',
  'assistant/audio/en-documentation-inventory.mp3',
  'assistant/audio/en-documentation.mp3',
  'assistant/audio/en-domain.mp3',
  'assistant/audio/en-education.mp3',
  'assistant/audio/en-experience-deals.mp3',
  'assistant/audio/en-experience.mp3',
  'assistant/audio/en-greeting-salaam.mp3',
  'assistant/audio/en-hello.mp3',
  'assistant/audio/en-language.mp3',
  'assistant/audio/en-navigation.mp3',
  'assistant/audio/en-profile-all.mp3',
  'assistant/audio/en-profile-facebook.mp3',
  'assistant/audio/en-profile-fiverr.mp3',
  'assistant/audio/en-profile-github.mp3',
  'assistant/audio/en-profile-instagram.mp3',
  'assistant/audio/en-profile-linkedin.mp3',
  'assistant/audio/en-profile-wordpress.mp3',
  'assistant/audio/en-projects.mp3',
  'assistant/audio/en-recruiter.mp3',
  'assistant/audio/en-scope.mp3',
  'assistant/audio/en-services.mp3',
  'assistant/audio/en-sourcing-recycling.mp3',
  'assistant/audio/en-sourcing.mp3',
  'assistant/audio/en-unknown.mp3',
  'assistant/audio/en-web-mobile.mp3',
  'assistant/audio/en-web-writing.mp3',
  'assistant/audio/en-web.mp3',
  'assistant/audio/en-writing-experience.mp3',
  'assistant/audio/en-writing-sop-contents.mp3',
  'assistant/audio/en-writing.mp3',
  'assistant/audio/en-youtube-readiness.mp3',
  'assistant/audio/en-youtube.mp3',
  'assistant/audio/ur-about-expertise.mp3',
  'assistant/audio/ur-assistant-identity.mp3',
  'assistant/audio/ur-automation-research.mp3',
  'assistant/audio/ur-automation.mp3',
  'assistant/audio/ur-bandagi-design.mp3',
  'assistant/audio/ur-bandagi.mp3',
  'assistant/audio/ur-bio-cv.mp3',
  'assistant/audio/ur-bio.mp3',
  'assistant/audio/ur-chaskabox-catalogue.mp3',
  'assistant/audio/ur-chaskabox-contribution.mp3',
  'assistant/audio/ur-chaskabox-metrics.mp3',
  'assistant/audio/ur-chaskabox-search.mp3',
  'assistant/audio/ur-chaskabox.mp3',
  'assistant/audio/ur-clarify.mp3',
  'assistant/audio/ur-contact.mp3',
  'assistant/audio/ur-documentation-data.mp3',
  'assistant/audio/ur-documentation-inventory.mp3',
  'assistant/audio/ur-documentation.mp3',
  'assistant/audio/ur-domain.mp3',
  'assistant/audio/ur-education.mp3',
  'assistant/audio/ur-experience-deals.mp3',
  'assistant/audio/ur-experience.mp3',
  'assistant/audio/ur-greeting-salaam.mp3',
  'assistant/audio/ur-hello.mp3',
  'assistant/audio/ur-language.mp3',
  'assistant/audio/ur-navigation.mp3',
  'assistant/audio/ur-profile-all.mp3',
  'assistant/audio/ur-profile-facebook.mp3',
  'assistant/audio/ur-profile-fiverr.mp3',
  'assistant/audio/ur-profile-github.mp3',
  'assistant/audio/ur-profile-instagram.mp3',
  'assistant/audio/ur-profile-linkedin.mp3',
  'assistant/audio/ur-profile-wordpress.mp3',
  'assistant/audio/ur-projects.mp3',
  'assistant/audio/ur-recruiter.mp3',
  'assistant/audio/ur-scope.mp3',
  'assistant/audio/ur-services.mp3',
  'assistant/audio/ur-sourcing-recycling.mp3',
  'assistant/audio/ur-sourcing.mp3',
  'assistant/audio/ur-unknown.mp3',
  'assistant/audio/ur-web-mobile.mp3',
  'assistant/audio/ur-web-writing.mp3',
  'assistant/audio/ur-web.mp3',
  'assistant/audio/ur-writing-experience.mp3',
  'assistant/audio/ur-writing-sop-contents.mp3',
  'assistant/audio/ur-writing.mp3',
  'assistant/audio/ur-youtube-readiness.mp3',
  'assistant/audio/ur-youtube.mp3'
].map(path => new URL(path, BASE).href));

const audioRoot = new URL('assistant/audio/', BASE).href;
// Fetch whole small MP3s once. Audio players often request byte ranges even
// for the first play. A 206 response cannot itself go in the Cache API.
async function audioResponse(request) {
  const cache = await caches.open(CACHE);
  let result = await cache.match(request.url);
  if (!result) {
    result = await fetch(request.url, {cache:'no-cache'});
    if (result.status !== 200 || !result.headers.get('Content-Type')?.startsWith('audio/')) return result;
    await cache.put(request.url, result.clone()).catch(() => {});
  }
  const range = request.headers.get('Range');
  if (!range) return result;
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || !(match[1] || match[2])) return result;
  const body = await result.arrayBuffer(), length = body.byteLength;
  const start = match[1] ? Number(match[1]) : Math.max(0,length-Number(match[2]));
  const end = match[1] && match[2] ? Math.min(length-1,Number(match[2])) : length-1;
  if (start > end) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+length}});
  return new Response(body.slice(start,end+1),{status:206,headers:{
    'Content-Type':'audio/mpeg', 'Accept-Ranges':'bytes',
    'Content-Length':String(end-start+1), 'Content-Range':'bytes '+start+'-'+end+'/'+length
  }});
}

async function currentShell(response) {
  return response.ok && response.type !== 'opaque' &&
    (response.headers.get('Content-Type') || '').includes('text/html') &&
    (await response.clone().text()).includes(releaseMarker);
}
function cacheable(response) {
  return response.redirected ? new Response(response.body, {
    status: response.status, statusText: response.statusText, headers: response.headers
  }) : response;
}
async function fetchNavigation(request) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch(request, {cache:'no-cache',redirect:'follow',signal:controller.signal});
    return {response:cacheable(response), matches:await currentShell(response)};
  } finally {
    clearTimeout(timer);
  }
}
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const response = await fetch(BASE, {cache:'reload'});
    if (!(await currentShell(response))) throw new Error('Portfolio release is not ready');
    const cache = await caches.open(CACHE);
    await cache.addAll([...assets].filter(url => !url.startsWith(audioRoot)).map(url => new Request(url, {cache:'reload'})));
    await Promise.all([...pages].map(async page => {
      const document = await fetch(page, {cache:'reload'});
      if (!(await currentShell(document))) throw new Error('Portfolio page release does not match');
      await cache.put(page, cacheable(document));
    }));
    await cache.put(BASE, response);
    // A missing or slow optional clip must not strand an older app shell.
    const audio = [...assets].filter(url => url.startsWith(audioRoot));
    const ctrl = new AbortController();
    const deadline = ctrl.signal;
    const timer = setTimeout(() => ctrl.abort(), 18000);
    await Promise.allSettled(Array.from({length:6}, async () => {
      while (audio.length && !deadline?.aborted) {
        const url = audio.pop();
        try {
          const data = await fetch(url,{cache:'reload',signal:deadline});
          if (data.status===200 && data.headers.get('Content-Type')?.startsWith('audio/')) await cache.put(url,data);
        } catch { /* First playback will retry this asset. */ }
      }
    }));
    clearTimeout(timer);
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
  if (request.method !== 'GET') return;
  if (request.url.startsWith(audioRoot) && assets.has(request.url)) {
    event.respondWith(audioResponse(request));
    return;
  }
  if (request.headers.has('Range')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const path = url.origin + url.pathname;
  const cacheKey = [BASE, INDEX].includes(path) ? BASE : pages.has(path) ? path : cleanPages.get(path);
  if (request.mode === 'navigate' && cacheKey) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const {response, matches} = await fetchNavigation(request);
        if (matches) {
          if (!url.search) await cache.put(cacheKey, response.clone()).catch(() => {});
          return response;
        }
        if (response.status >= 400 && response.status < 500) return response;
      } catch { /* Keep the last matching shell available offline. */ }
      return await cache.match(cacheKey) ?? new Response('The portfolio is unavailable offline.', {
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
