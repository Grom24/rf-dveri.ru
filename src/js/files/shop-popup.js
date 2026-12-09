import {mhzModules} from './modules.js';

const errorMessages = {
  cart: 'Не удалось добавить товар в корзину. Попробуйте ещё раз.',
  favorites: 'Не удалось изменить избранное. Попробуйте ещё раз.',
  quantity: 'Не удалось изменить количество. Попробуйте ещё раз.',
  count: 'Не удалось обновить счётчик. Обновите страницу, чтобы проверить список.',
};

const notice = document.createElement('div');
notice.className = 'shop-error';
notice.innerHTML = `
  <p class="shop-error__message" role="alert" aria-atomic="true"></p>
  <button type="button" class="shop-error__close" aria-label="Закрыть сообщение" hidden>×</button>
`;
const message = notice.querySelector('.shop-error__message');
const close = notice.querySelector('.shop-error__close');
document.body.append(notice);
let previousFocus;

close.addEventListener('click', () => {
  clearShopError();
  if (previousFocus?.isConnected) previousFocus.focus();
});

export function showShopError(action) {
  previousFocus = document.activeElement;
  message.textContent = errorMessages[action] ?? 'Не удалось выполнить действие. Попробуйте ещё раз.';
  close.hidden = false;
}

export function clearShopError() {
  message.textContent = '';
  close.hidden = true;
}

function watchShopRequest(request, action) {
  request.timeout ||= 15000;
  const fail = () => showShopError(action);
  request.addEventListener('error', fail, {once: true});
  request.addEventListener('timeout', fail, {once: true});
  request.addEventListener('load', () => {
    if (request.status !== 200) fail();
  }, {once: true});
}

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
Object.assign(window, {loadingInit, loadingEnd, showPopup, showShopError, watchShopRequest});
