const launcher = document.getElementById('assistant-open');
launcher.hidden = false;
launcher.addEventListener('click', async function loadGuide() {
  if (launcher.disabled) return;
  launcher.disabled = true;
  launcher.setAttribute('aria-busy', 'true');
  try {
    await import('./client.mjs');
    launcher.disabled = false;
    launcher.dispatchEvent(new Event('rahnuma:open'));
  } catch {
    const dialog = document.getElementById('portfolio-assistant');
    dialog.querySelector('#guide-voice-status').textContent =
      'Rahnuma could not load. The contact section is still available.';
    document.getElementById('guide-contact').addEventListener('click', () => dialog.close(), { once:true });
    dialog.showModal();
  } finally {
    launcher.disabled = false;
    launcher.removeAttribute('aria-busy');
  }
});
