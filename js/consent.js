// Cookie banner. Stores the choice in localStorage and sends a Consent Mode update.
// The 'cookie_consent_update' event lets GTM fire GA straight after someone accepts.
(function () {
  const KEY = 'analytics-consent';
  const banner = document.querySelector('.cookie-banner');
  if (!banner) return;

  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function clearGaCookies() {
    const host = location.hostname;
    const domains = [host, '.' + host.replace(/^www\./, '')];
    document.cookie.split(';').forEach((c) => {
      const name = c.split('=')[0].trim();
      if (!/^_ga/.test(name)) return;
      document.cookie = `${name}=; Max-Age=0; path=/`;
      domains.forEach((d) => { document.cookie = `${name}=; Max-Age=0; path=/; domain=${d}`; });
    });
  }

  function choose(value) {
    try { localStorage.setItem(KEY, value); } catch (e) {}
    gtag('consent', 'update', { analytics_storage: value });
    if (value === 'granted') dataLayer.push({ event: 'cookie_consent_update' });
    else clearGaCookies();
    banner.hidden = true;
  }

  banner.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-consent]');
    if (btn) choose(btn.dataset.consent);
  });

  document.querySelectorAll('[data-cookie-settings]').forEach((btn) => {
    btn.addEventListener('click', () => {
      banner.hidden = false;
      banner.querySelector('[data-consent]').focus();
    });
  });

  if (!stored()) banner.hidden = false;
})();
