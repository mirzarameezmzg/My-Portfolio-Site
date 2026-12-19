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
    let timeout;
    let checking = false;
    function showUpdate() {
      const waiting = registration.waiting && navigator.serviceWorker.controller;
      updateButton.hidden = !(waiting || installed() || checking || reloadAfterUpdate);
      updateButton.textContent = waiting || reloadAfterUpdate ? 'Update app' : 'Check for updates';
      updateButton.disabled = checking || reloadAfterUpdate;
    }
    function reset(message) {
      clearTimeout(timeout);
      checking = reloadAfterUpdate = false;
      showStatus(message);
      showUpdate();
    }
    function watchInstalling() {
      const worker = registration.installing;
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed') {
          if (checking) reset('Update ready. Choose Update app to restart.');
          setTimeout(showUpdate, 0);
        } else if (worker.state === 'redundant' && checking) {
          reset('Update could not be downloaded. Try again when connected.');
        } else showUpdate();
      });
    }
    registration.addEventListener('updatefound', watchInstalling);
    standalone.addEventListener('change', showUpdate);
    window.addEventListener('pageshow', showUpdate);
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloadAfterUpdate) {
        clearTimeout(timeout);
        reloadAfterUpdate = false;
        window.location.reload();
      } else {
        showUpdate();
      }
    });
    watchInstalling();
    showUpdate();
    updateButton.addEventListener('click', async () => {
      if (checking || reloadAfterUpdate) return;
      const waiting = registration.waiting;
      if (waiting) {
        reloadAfterUpdate = true;
        showUpdate();
        showStatus('Updating the portfolio…');
        timeout = setTimeout(() => reset('Update did not finish. Please try again.'), 15000);
        try { waiting.postMessage({type:'APPLY_PORTFOLIO_UPDATE'}); }
        catch { reset('Update could not start. Please try again.'); }
        return;
      }
      if (!navigator.onLine) return reset('You’re offline. Reconnect to check for updates.');
      checking = true;
      showUpdate();
      showStatus('Checking for updates…');
      timeout = setTimeout(() => reset('Update check timed out. Please try again.'), 30000);
      try {
        await registration.update();
        if (!checking) return;
        if (registration.waiting) reset('Update ready. Choose Update app to restart.');
        else if (registration.installing) showStatus('Downloading the update…');
        else reset('Your portfolio app is up to date.');
      } catch { reset('Unable to check for updates. Please try again.'); }
    });
    let checked = 0;
    function checkUpdate() {
      showUpdate();
      if (checking || reloadAfterUpdate || registration.waiting || Date.now()-checked < 60000 || !navigator.onLine) return;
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
