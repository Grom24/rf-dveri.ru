import {mhzModules} from './modules.js';

// Точки подключения индикатора загрузки в шаблоне CMS.
function loadingInit() {}

function loadingEnd() {}

function showPopup(popup, html) {
  const controller = mhzModules.popup;
  const body = popup?.querySelector('.popup__body');
  if (!controller || !body || !popup.id || !popup.isConnected) return;

  // HTML формирует серверный шаблон CMS.
  body.innerHTML = html;

  if (!controller.isOpen) {
    controller.lastFocusEl = document.activeElement;
  }
  controller.youTubeCode = null;
  return controller.open(`#${CSS.escape(popup.id)}`);
}

// library.js вызывает эти функции из обычного скрипта.
Object.assign(window, {loadingInit, loadingEnd, showPopup});
