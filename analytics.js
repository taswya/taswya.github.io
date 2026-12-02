(() => {
  const measurementId = 'G-K4CSH2EC71';
  const disableKey = `ga-disable-${measurementId}`;
  const choiceKey = 'taswya-analytics-choice';
  const panel = document.querySelector('#analytics-choice');
  const settings = document.querySelector('#analytics-settings');
  const title = panel.querySelector('#analytics-title');
  let choice = readPreference(choiceKey);
  let tagLoaded = false;
  let pageViewSent = false;
  let openedFromSettings = location.hash === '#analytics-settings';

  window[disableKey] = true;

  function gtag() {
    window.dataLayer.push(arguments);
  }

  function allowed() {
    return choice === 'allow' && location.origin === 'https://taswya.github.io';
  }

  function startAnalytics() {
    if (!allowed()) return;
    window[disableKey] = false;
    if (!tagLoaded) {
      tagLoaded = true;
      window.dataLayer = window.dataLayer || [];
      gtag('consent', 'default', {
        analytics_storage: 'granted',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
      gtag('js', new Date());
      gtag('config', measurementId, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        cookie_domain: 'none',
        cookie_path: '/',
        page_location: location.origin + location.pathname,
        page_referrer: document.referrer ? new URL(document.referrer).origin : ''
      });

      const script = document.createElement('script');
      script.async = true;
      script.referrerPolicy = 'no-referrer';
      script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
      document.head.append(script);
    }
    if (!pageViewSent) {
      pageViewSent = true;
      gtag('event', 'page_view');
    }
  }

  function stopAnalytics() {
    window[disableKey] = true;
    for (const name of ['_ga', `_ga_${measurementId.slice(2)}`]) {
      document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax`;
    }
  }

  function recordWhatsAppClick() {
    if (allowed() && tagLoaded) gtag('event', 'whatsapp_click');
  }

  function showPanel(show) {
    panel.hidden = !show;
    settings.setAttribute('aria-expanded', String(show));
  }

  function openSettings() {
    openedFromSettings = true;
    showPanel(true);
    title.focus();
  }

  function applyChoice(next) {
    const returnFocus = panel.contains(document.activeElement);
    choice = next;
    savePreference(choiceKey, next);
    showPanel(false);
    if (returnFocus) {
      const target = openedFromSettings ? settings : document.querySelector('#main');
      target.focus({ preventScroll: true });
    }
    if (choice === 'allow') startAnalytics();
    else stopAnalytics();
  }

  settings.addEventListener('click', openSettings);
  panel.addEventListener('click', (event) => {
    const button = event.target.closest('[data-analytics-choice]');
    if (button) applyChoice(button.dataset.analyticsChoice);
  });
  window.addEventListener('hashchange', () => {
    if (location.hash === '#analytics-settings') openSettings();
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== choiceKey && event.key !== null) return;
    choice = readPreference(choiceKey);
    if (choice === 'allow') startAnalytics();
    else stopAnalytics();
    showPanel(!choice);
  });
  document.addEventListener('taswya:whatsapp-click', recordWhatsAppClick);
  document.querySelector('[data-whatsapp-link]').addEventListener('click', recordWhatsAppClick);

  settings.hidden = false;
  showPanel(!choice || location.hash === '#analytics-settings');
  if (choice === 'allow') startAnalytics();
})();
