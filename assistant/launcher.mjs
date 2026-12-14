const launcher = document.getElementById('assistant-open');
launcher.hidden = false;
launcher.addEventListener('click', async function loadGuide() {
  if (launcher.getAttribute('aria-busy') === 'true') return;
  launcher.setAttribute('aria-busy', 'true');
  try {
    await import('./client.mjs');
    // Native dialog close restores focus to the active element at showModal().
    launcher.focus({preventScroll:true});
    launcher.dispatchEvent(new Event('rahnuma:open'));
  } catch {
    const dialog = document.getElementById('portfolio-assistant');
    dialog.querySelector('#guide-voice-status').textContent =
      'Rahnuma could not load. The contact section is still available.';
    document.getElementById('guide-contact').addEventListener('click', () => dialog.close(), { once:true });
    launcher.focus({preventScroll:true});
    dialog.showModal();
  } finally {
    launcher.removeAttribute('aria-busy');
  }
});
