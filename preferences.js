const siteRoot = document.documentElement;
const preferenceKeys = { language: 'taswya-language', theme: 'taswya-theme' };

function readPreference(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function savePreference(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Preferences still work for this page. */ }
}

const sitePreferences = {
  language: readPreference(preferenceKeys.language) === 'en' ? 'en' : 'ar',
  theme: readPreference(preferenceKeys.theme) === 'dark' ? 'dark' : 'light',
  text(arabic, english) { return this.language === 'en' ? english : arabic; }
};
siteRoot.dataset.theme = sitePreferences.theme;

document.addEventListener('DOMContentLoaded', () => {
  const controls = document.querySelector('[data-preferences]');
  if (!controls) return;

  controls.innerHTML = `
    <button class="preference-button" type="button" data-language>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
        <circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>
      </svg><span></span>
    </button>
    <button class="preference-button" type="button" data-theme-toggle>
      <svg class="moon-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M21 13.2A9 9 0 0 1 10.8 3 9 9 0 1 0 21 13.2Z"/></svg>
      <svg class="sun-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2m10-10h-2M4 12H2m17.1-7.1-1.4 1.4M6.3 17.7l-1.4 1.4m14.2 0-1.4-1.4M6.3 6.3 4.9 4.9"/></svg>
    </button>`;

  const languageButton = controls.querySelector('[data-language]');
  const languageLabel = languageButton.querySelector('span');
  const themeButton = controls.querySelector('[data-theme-toggle]');
  const attributes = { 'data-en-alt': 'alt', 'data-en-label': 'aria-label', 'data-en-placeholder': 'placeholder', 'data-en-content': 'content' };
  const translations = [];

  for (const element of document.querySelectorAll('[data-en]')) {
    translations.push([element, null, element.textContent, element.dataset.en]);
  }
  for (const [marker, attribute] of Object.entries(attributes)) {
    for (const element of document.querySelectorAll(`[${marker}]`)) {
      translations.push([element, attribute, element.getAttribute(attribute), element.getAttribute(marker)]);
    }
  }

  function updateTheme() {
    siteRoot.dataset.theme = sitePreferences.theme;
    const label = sitePreferences.theme === 'dark'
      ? sitePreferences.text('فعّل المظهر الفاتح', 'Switch to light mode')
      : sitePreferences.text('فعّل المظهر الداكن', 'Switch to dark mode');
    themeButton.setAttribute('aria-label', label);
    themeButton.title = label;
  }

  function updateLanguage() {
    const { language } = sitePreferences;
    const english = language === 'en';
    siteRoot.lang = language;
    siteRoot.dir = english ? 'ltr' : 'rtl';
    for (const [element, attribute, arabic, translation] of translations) {
      const value = english ? translation : arabic;
      if (attribute) element.setAttribute(attribute, value);
      else element.textContent = value;
    }
    const nextLabel = english ? 'التبديل إلى العربية' : 'Switch to English';
    languageLabel.lang = english ? 'ar' : 'en';
    languageLabel.textContent = english ? 'عربي' : 'EN';
    languageButton.setAttribute('lang', english ? 'ar' : 'en');
    languageButton.setAttribute('aria-label', nextLabel);
    languageButton.title = nextLabel;
    updateTheme();
    document.dispatchEvent(new Event('taswya:language'));
  }

  themeButton.addEventListener('click', () => {
    sitePreferences.theme = sitePreferences.theme === 'dark' ? 'light' : 'dark';
    savePreference(preferenceKeys.theme, sitePreferences.theme);
    updateTheme();
  });
  languageButton.addEventListener('click', () => {
    sitePreferences.language = sitePreferences.language === 'en' ? 'ar' : 'en';
    savePreference(preferenceKeys.language, sitePreferences.language);
    updateLanguage();
  });

  updateLanguage();
  controls.hidden = false;
});
