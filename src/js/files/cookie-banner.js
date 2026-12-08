const dismissalKey = 'rf-dveri:cookie-banner-dismissed:v1';
const dismissalDuration = 180 * 24 * 60 * 60 * 1000;

function isDismissed() {
  try {
    return Number(localStorage.getItem(dismissalKey)) > Date.now();
  } catch {
    return false;
  }
}

const banner = document.getElementById('cookie-banner');
if (banner) {
  banner.hidden = isDismissed();
  banner.querySelector('[data-cookie-close]').addEventListener('click', () => {
    banner.hidden = true;
    try {
      localStorage.setItem(dismissalKey, String(Date.now() + dismissalDuration));
    } catch {
      // Если хранилище заблокировано, баннер закрывается на текущей странице.
    }
  });

  window.addEventListener('storage', (event) => {
    if (event.key === dismissalKey || event.key === null) banner.hidden = isDismissed();
  });
}
