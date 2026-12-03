const storageKey = 'rf-dveri:cookie-consent:v1';
const maxAge = 180 * 24 * 60 * 60 * 1000;

function isCookieChoice(choice) {
  return choice === 'all' || choice === 'necessary';
}

function readChoice() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (isCookieChoice(saved?.choice) && Number.isFinite(saved.expiresAt) && saved.expiresAt > Date.now()) {
      return saved.choice;
    }
  } catch {
    // При недоступном хранилище выбор действует до перехода со страницы.
  }
  return null;
}

let choice = readChoice();

export function hasOptionalCookieConsent() {
  return choice === 'all';
}

function initCookieBanner() {
  const banner = document.getElementById('cookie-banner');
  if (!banner) return;

  const settings = document.querySelector('[data-cookie-settings]');
  const heading = banner.querySelector('h2');
  const status = banner.querySelector('[data-cookie-status]');
  let openedFromSettings = false;

  function setVisible(visible) {
    banner.hidden = !visible;
    settings.setAttribute('aria-expanded', String(visible));
    status.hidden = !openedFromSettings || !choice;
    status.textContent = hasOptionalCookieConsent()
      ? 'Сейчас разрешены все cookies.'
      : 'Сейчас разрешены только необходимые cookies.';
  }

  function close() {
    const restoreFocus = openedFromSettings;
    openedFromSettings = false;
    setVisible(false);
    if (restoreFocus) settings.focus({preventScroll: true});
  }

  settings.hidden = false;
  setVisible(!choice);
  settings.addEventListener('click', () => {
    openedFromSettings = true;
    setVisible(true);
    heading.focus({preventScroll: true});
  });

  banner.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !openedFromSettings) return;
    event.preventDefault();
    close();
  });

  banner.addEventListener('click', (event) => {
    const nextChoice = event.target.closest('[data-cookie-choice]')?.dataset.cookieChoice;
    if (!isCookieChoice(nextChoice)) return;

    choice = nextChoice;
    try {
      localStorage.setItem(storageKey, JSON.stringify({choice, expiresAt: Date.now() + maxAge}));
    } catch {
      // Выбор можно применить даже при заблокированном хранилище.
    }
    close();
    window.dispatchEvent(new Event('cookieconsentchange'));
  });

  window.addEventListener('storage', (event) => {
    if (event.key !== storageKey && event.key !== null) return;
    choice = readChoice();
    setVisible(openedFromSettings || !choice);
    window.dispatchEvent(new Event('cookieconsentchange'));
  });
}

initCookieBanner();
