import {bodyLockStatus} from './functions.js';
import {mhzModules} from './modules.js';
import {getRutubeEmbedUrl} from './rutube.js';

const popup = document.getElementById('tv-player');
const controller = mhzModules.popup;

if (popup && controller) {
  const screen = popup.querySelector('[data-tv-screen]');
  const heading = popup.querySelector('#tv-player-title');
  const external = popup.querySelector('[data-tv-external]');

  document.addEventListener('click', async (event) => {
    const link = event.target.closest('a[data-tv-video]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        !bodyLockStatus || controller.isOpen) return;

    const embed = getRutubeEmbedUrl(link.href);
    if (!embed) return;

    event.preventDefault();
    const title = link.closest('.tv-card')?.querySelector('.tv-card__title')?.textContent.trim() || 'Видео RUTUBE';
    heading.textContent = title;
    external.href = link.href;
    controller.lastFocusEl = link;
    controller.youTubeCode = null;
    await controller.open('#tv-player');
    if (popup.getAttribute('aria-hidden') !== 'false') return;

    embed.searchParams.set('autoplay', 'true');
    const iframe = document.createElement('iframe');
    iframe.title = title;
    iframe.allow = 'autoplay; fullscreen';
    iframe.allowFullscreen = true;
    iframe.src = embed.href;
    screen.replaceChildren(iframe);
  });

  document.addEventListener('beforePopupClose', ({detail}) => {
    if (detail.popup.previousOpen.element === popup) screen.replaceChildren();
  });
}
