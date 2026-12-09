const installButton = document.getElementById('install-app');
const updateButton = document.getElementById('refresh-app');
const status = document.getElementById('app-status');
const standalone = matchMedia('(display-mode: standalone)');
const appleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
const appleDesktop = /Macintosh/.test(navigator.userAgent) && /Safari\//.test(navigator.userAgent) &&
  !/Chrome\/|Chromium\/|Edg\//.test(navigator.userAgent);
const installed = () => standalone.matches || navigator.standalone === true;
let installEvent;

function showStatus(message) {
  status.hidden = !message;
  status.textContent = message;
}
function syncInstallButton() {
  installButton.hidden = installed() || !(installEvent || appleMobile || appleDesktop);
}
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installEvent = event;
  syncInstallButton();
});
window.addEventListener('appinstalled', () => {
  installEvent = undefined;
  installButton.hidden = true;
  showStatus('Portfolio installed.');
});
standalone.addEventListener('change', syncInstallButton);
installButton.addEventListener('click', async () => {
  if (!installEvent) {
    showStatus(appleMobile
      ? 'In Safari, choose Share → Add to Home Screen → Open as Web App.'
      : 'In Safari, choose Share → Add to Dock, if it is available.');
    return;
  }
  const prompt = installEvent;
  installEvent = undefined;
  syncInstallButton();
  try {
    await prompt.prompt();
  } catch {
    showStatus('Open your browser menu to look for an installation option.');
  }
});
syncInstallButton();

const links = [...document.querySelectorAll('.app-nav a')];
const sections = links.map(link => ({link, section:document.getElementById(link.hash.slice(1))}))
  .sort((a,b) => a.section.compareDocumentPosition(b.section) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
let scrollFrame;
function syncNavigation() {
  scrollFrame = undefined;
  const offset = (document.querySelector('.masthead')?.getBoundingClientRect().bottom ?? 0) + 90;
  let current = sections[0]?.link;
  for (const {link, section} of sections) if (section.getBoundingClientRect().top <= offset) current = link;
  for (const link of links) {
    if (link === current) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
function scheduleNavigation() {
  if (scrollFrame === undefined) scrollFrame = requestAnimationFrame(syncNavigation);
}
window.addEventListener('scroll', scheduleNavigation, {passive:true});
window.addEventListener('resize', scheduleNavigation);
window.addEventListener('hashchange', scheduleNavigation);
scheduleNavigation();

if ('serviceWorker' in navigator && window.isSecureContext) {
  async function register() {
    const registration = await navigator.serviceWorker.register(new URL('./sw.js', import.meta.url), {
      updateViaCache:'none'
    });
    let reloadAfterUpdate = false;
    function showUpdate() {
      updateButton.hidden = !(registration.waiting && navigator.serviceWorker.controller);
    }
    function watchInstalling() {
      const installing = registration.installing;
      installing?.addEventListener('statechange', showUpdate);
    }
    registration.addEventListener('updatefound', watchInstalling);
    watchInstalling();
    showUpdate();
    updateButton.addEventListener('click', () => {
      if (!registration.waiting) return;
      reloadAfterUpdate = true;
      updateButton.disabled = true;
      showStatus('Updating the portfolio…');
      registration.waiting.postMessage({type:'APPLY_PORTFOLIO_UPDATE'});
    });
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      showUpdate();
      if (reloadAfterUpdate) window.location.reload();
    });
    let checked = 0;
    function checkUpdate() {
      if (Date.now()-checked < 60000 || !navigator.onLine) return;
      checked = Date.now();
      registration.update().catch(() => {});
    }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) checkUpdate();
    });
    window.addEventListener('online', checkUpdate);
    checkUpdate();
  }
  const start = () => register().catch(() => {});
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, {once:true});
}
