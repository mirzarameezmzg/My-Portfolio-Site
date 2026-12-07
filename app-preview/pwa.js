if ('serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(error => {
      console.warn('Offline portfolio setup failed.', error);
    });
  });
}

const appLinks = [...document.querySelectorAll('.app-nav a')];
const appSections = [...appLinks].sort((a, b) => {
  const first = document.getElementById(a.hash.slice(1));
  const second = document.getElementById(b.hash.slice(1));
  return first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
});
const appHeader = document.querySelector('.masthead');
let appFrame = 0;

function updateAppLocation() {
  appFrame = 0;
  const threshold = (appHeader?.getBoundingClientRect().bottom ?? 0) + 90;
  let current = appSections[0];
  for (const link of appSections) {
    const section = document.getElementById(link.hash.slice(1));
    if (section.getBoundingClientRect().top <= threshold) current = link;
  }
  for (const link of appLinks) {
    if (link === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

function scheduleAppLocation() {
  if (!appFrame) appFrame = requestAnimationFrame(updateAppLocation);
}

window.addEventListener('scroll', scheduleAppLocation, { passive: true });
window.addEventListener('resize', scheduleAppLocation);
window.addEventListener('hashchange', scheduleAppLocation);
scheduleAppLocation();
