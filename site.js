const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#main-nav');

function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open
    ? sitePreferences.text('إغلاق القائمة', 'Close menu')
    : sitePreferences.text('فتح القائمة', 'Open menu'));
  menuToggle.querySelector('use').setAttribute('href', open ? '#icon-close' : '#icon-menu');
}

document.documentElement.classList.add('js');
menuToggle.addEventListener('click', () => {
  setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuToggle.focus();
  }
});

function updateCurrentLink() {
  const current = navigation.querySelector('a[aria-current]');
  const active = Array.from(navigation.querySelectorAll('a')).find((link) => link.hash === (location.hash || '#home'));
  current?.removeAttribute('aria-current');
  active?.setAttribute('aria-current', 'location');
}

navigation.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || menuToggle.getAttribute('aria-expanded') !== 'true') return;
  setMenu(false);
  const target = document.getElementById(link.hash.slice(1));
  target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
});
window.addEventListener('hashchange', updateCurrentLink);
updateCurrentLink();

const calculator = document.querySelector('#settlement-calculator');
const result = document.querySelector('#calc-result');
const calculatorFields = calculator.elements;
const executionOption = calculatorFields.status.querySelector('[value="1.1"]');
let calculation;

function renderCalculation() {
  if (!calculation) return;
  const locale = sitePreferences.text('ar-EG', 'en-EG');
  const currency = new Intl.NumberFormat(locale, { style: 'currency', currency: 'EGP', maximumFractionDigits: 0 });
  for (const [key, amount] of Object.entries(calculation)) {
    document.getElementById(`res-${key}`).textContent = currency.format(amount);
  }
}

function updateCustomerType() {
  executionOption.disabled = calculatorFields.customer.value === 'individual';
  if (executionOption.disabled && executionOption.selected) calculatorFields.status.value = '1.3';
}

calculatorFields.customer.addEventListener('change', updateCustomerType);
calculator.addEventListener('input', () => { result.hidden = true; });
calculator.addEventListener('reset', () => {
  result.hidden = true;
  queueMicrotask(updateCustomerType);
});

calculator.addEventListener('submit', (event) => {
  event.preventDefault();
  const debt = calculatorFields.debt.valueAsNumber;
  const rate = calculatorFields.rate.valueAsNumber || 0;
  const available = calculatorFields.available.valueAsNumber || 0;
  const status = Number(calculatorFields.status.value);
  const total = debt * (1 + rate / 100);
  if (!Number.isFinite(total)) {
    calculatorFields.debt.setCustomValidity(sitePreferences.text('أدخل مبلغًا وفائدة ضمن نطاق الحاسبة.', 'Enter an amount and interest rate within the calculator’s range.'));
    calculatorFields.debt.reportValidity();
    return;
  }

  // The existing site uses a simplified scenario based on the customer and arrears stage.
  const settlementRatio = calculatorFields.customer.value === 'company' ? 0.42 : 0.5;
  let settlement = total * settlementRatio;
  if (available > 0 && available < settlement) settlement = Math.max(total * 0.55, available * 1.25);
  if (available >= settlement) settlement = available * 0.85;
  settlement = Math.min(settlement, total * status * 0.9, total);

  calculation = { total, settle: settlement, monthly: total * 0.035, savings: total - settlement };
  renderCalculation();
  result.hidden = false;
});

function clearCalculatorError() {
  calculatorFields.debt.setCustomValidity('');
}
calculator.addEventListener('input', clearCalculatorError);
calculator.addEventListener('reset', clearCalculatorError);

const consultationForm = document.querySelector('#consultation-form');
const contactFields = consultationForm.elements;
consultationForm.addEventListener('input', (event) => {
  event.target.setCustomValidity('');
});
consultationForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = contactFields.customerName.value.trim();
  const phone = contactFields.phone.value.trim();
  const digits = phone.match(/[0-9٠-٩۰-۹]/g) || [];
  if (!name) {
    contactFields.customerName.setCustomValidity(sitePreferences.text('اكتب اسمك للمتابعة.', 'Enter your name to continue.'));
    contactFields.customerName.reportValidity();
    return;
  }
  if (digits.length < 7 || digits.length > 15 || /[^0-9٠-٩۰-۹+()\s-]/.test(phone)) {
    contactFields.phone.setCustomValidity(sitePreferences.text('اكتب رقم هاتف صالحًا للمتابعة.', 'Enter a valid phone number to continue.'));
    contactFields.phone.reportValidity();
    return;
  }

  const note = contactFields.message.value.trim();
  const lines = [
    sitePreferences.text('مرحبًا، أرغب في طلب استشارة من مكتب تسوية.', 'Hello, I would like to request a consultation with Taswya.'),
    `${sitePreferences.text('الاسم', 'Name')}: ${name}`,
    `${sitePreferences.text('الهاتف', 'Phone')}: ${phone}`,
    `${sitePreferences.text('الخدمة', 'Service')}: ${contactFields.service.selectedOptions[0].textContent}`
  ];
  if (contactFields.governorate.value) {
    const governorate = contactFields.governorate.selectedOptions[0].textContent;
    lines.push(`${sitePreferences.text('المحافظة', 'Governorate')}: ${governorate}`);
  }
  if (note) lines.push(`${sitePreferences.text('نبذة عن الحالة', 'Brief description')}: ${note}`);
  const url = new URL('https://wa.me/201112825856');
  url.searchParams.set('text', lines.join('\n'));
  window.open(url.href, '_blank', 'noopener,noreferrer');
  document.dispatchEvent(new Event('taswya:whatsapp-click'));
});

calculator.hidden = false;
consultationForm.hidden = false;

const tagline = document.querySelector('.tagline');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let taglineObserver;
let taglineRevealed = false;

function animateTagline() {
  taglineObserver?.disconnect();
  if (taglineRevealed || !('IntersectionObserver' in window) || reducedMotion.matches) return;
  const words = [];
  Array.from(tagline.children).forEach((line) => {
    const pieces = line.textContent.trim().split(/\s+/);
    line.replaceChildren();
    pieces.forEach((piece, index) => {
      if (index) line.append(' ');
      const word = document.createElement('span');
      word.className = 'tagline-word pending';
      word.textContent = piece;
      words.push(word);
      line.append(word);
    });
  });
  taglineObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    taglineRevealed = true;
    words.forEach((word, index) => {
      setTimeout(() => word.classList.remove('pending'), index * 55);
    });
    taglineObserver.disconnect();
  }, { threshold: 0.35 });
  taglineObserver.observe(tagline);
}

const ticker = document.querySelector('#institution-ticker');
const tickerToggle = document.querySelector('.ticker-toggle');

function renderTicker() {
  for (const lane of ticker.querySelectorAll('[data-lane]')) {
    const list = document.createElement('ul');
    for (const item of document.querySelectorAll(`[data-group="${lane.dataset.lane}"] li`)) {
      const label = document.createElement('li');
      label.textContent = item.textContent;
      list.append(label);
    }
    lane.replaceChildren(list, list.cloneNode(true));
  }
}

function updateTickerButton() {
  tickerToggle.textContent = ticker.hasAttribute('data-paused')
    ? sitePreferences.text('استئناف الشريط', 'Resume scrolling')
    : sitePreferences.text('إيقاف الشريط مؤقتًا', 'Pause scrolling');
}

tickerToggle.addEventListener('click', () => {
  ticker.toggleAttribute('data-paused');
  updateTickerButton();
});
ticker.classList.add('is-moving');
ticker.hidden = false;
tickerToggle.hidden = false;

document.addEventListener('taswya:language', () => {
  setMenu(menuToggle.getAttribute('aria-expanded') === 'true');
  renderCalculation();
  clearCalculatorError();
  contactFields.customerName.setCustomValidity('');
  contactFields.phone.setCustomValidity('');
  animateTagline();
  renderTicker();
  updateTickerButton();
});
