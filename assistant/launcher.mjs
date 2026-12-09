const launcher = document.getElementById('assistant-open');
launcher.hidden = false;
launcher.addEventListener('click', async function loadGuide() {
  launcher.disabled = true;
  launcher.setAttribute('aria-busy', 'true');
  try {
    await import('./client.mjs');
    launcher.removeEventListener('click', loadGuide);
    launcher.disabled = false;
    launcher.focus();
    launcher.click();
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
