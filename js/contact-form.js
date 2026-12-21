// Contact form: the Email button shows/hides it; submits to Web3Forms with fetch.
(function () {
  const toggle = document.querySelector('[data-form-toggle]');
  const form = document.getElementById('contact-form');
  if (!toggle || !form) return;
  const status = form.querySelector('.form-status');
  const submit = form.querySelector('[type="submit"]');

  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    form.hidden = !open;
    if (open) form.querySelector('input:not([type="hidden"]):not([name="botcheck"])').focus();
  });

  function setStatus(text, kind) {
    status.textContent = text;
    status.className = 'form-status' + (kind ? ' is-' + kind : '');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.botcheck.checked) return;   // filled in by a bot

    submit.disabled = true;
    setStatus('Sending…');
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Send failed');
      form.reset();
      setStatus("Thanks, your message is on its way. I'll get back to you soon.", 'ok');
    } catch (err) {
      setStatus('Sorry, that didn’t send. Please try again, or email hello@iamherro.dev.', 'error');
    } finally {
      submit.disabled = false;
    }
  });
})();
