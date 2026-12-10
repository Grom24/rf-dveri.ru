import {bodyLockStatus} from '../files/functions.js';
import {clearError} from '../files/shop-popup.js';

function fillProductPopup(popup, product) {
  popup.querySelector('[data-product-name]').textContent = product.name;
  const imageSlot = popup.querySelector('[data-product-image]');
  imageSlot.replaceChildren();
  if (product.image) {
    const image = new Image(44, 98);
    image.alt = '';
    image.src = product.image;
    imageSlot.append(image);
  }
}

function updateBadgeCount(badges, count) {
  badges.forEach((badge) => {
    badge.textContent = count || '';
    badge.hidden = count === 0;
  });
}

// Локальная демонстрация. На сайте окна открываются после ответа магазина.
function initProductPreview() {
  const page = document.querySelector('[data-product-preview]');
  const cartPopup = document.getElementById('cart-added');
  const favoritePopup = document.getElementById('favorite-added');
  if (!page || !cartPopup || !favoritePopup) return;

  const cart = new Map();
  const favorites = new Set();
  const cartBadges = document.querySelectorAll('[data-product-count="cart"]');
  const favoriteBadges = document.querySelectorAll('[data-product-count="favorites"]');
  const currency = new Intl.NumberFormat('ru-RU', {style: 'currency', currency: 'RUB', minimumFractionDigits: 0});
  const plural = new Intl.PluralRules('ru-RU');
  const itemLabels = {one: 'товар', few: 'товара', many: 'товаров', other: 'товара'};
  const amountInput = cartPopup.querySelector('[data-cart-amount]');
  const decrease = cartPopup.querySelector('[data-cart-quantity="-1"]');
  const selection = cartPopup.querySelector('details');
  const cartItems = selection.querySelector('[data-product-items]');
  const cartError = 'Не удалось добавить товар в корзину. Попробуйте ещё раз.';
  const favoriteError = 'Не удалось изменить избранное. Попробуйте ещё раз.';
  let activeCartItem;

  function updateCart(syncInput = true) {
    const {amount, price} = activeCartItem;
    const total = Array.from(cart.values()).reduce((sum, item) => sum + item.amount, 0);
    updateBadgeCount(cartBadges, total);
    cartPopup.querySelector('[data-cart-count]').textContent = `Всего в вашей корзине ${total} ${itemLabels[plural.select(total)]}`;
    if (syncInput) amountInput.value = amount;
    cartPopup.querySelector('[data-cart-price]').textContent = currency.format(price * amount);
    decrease.disabled = amount === 1;
    const rows = Array.from(cart.values(), ({name, amount}) => {
      const item = document.createElement('li');
      item.textContent = amount > 1 ? `${name} × ${amount}` : name;
      return item;
    });
    cartItems.replaceChildren(...rows);
  }

  // Обработчик на странице заполняет окно перед обработчиком data-popup на document.
  page.addEventListener('click', (event) => {
    if (!bodyLockStatus) return;
    const button = event.target.closest('.product-card__cart, .product-card__fav');
    if (!button) return;
    delete button.dataset.popup;
    const favorite = button.matches('.product-card__fav');
    const card = button.closest('.product-card');
    const title = card?.querySelector('.product-card__name');
    const name = title?.textContent.trim();
    if (!name) {
      window.showError(favorite ? favoriteError : cartError);
      return;
    }
    const href = title.getAttribute('href');
    const key = card.dataset.productId || (href && href !== '#' ? href : name);
    const image = card.querySelector('.product-card__image.is-active, .product-card__image:only-child');
    const product = {name, image: image?.currentSrc || image?.getAttribute('src')};

    if (favorite) {
      clearError();
      if (favorites.delete(key)) {
        button.setAttribute('aria-pressed', 'false');
      } else {
        favorites.add(key);
        button.setAttribute('aria-pressed', 'true');
        fillProductPopup(favoritePopup, product);
        button.dataset.popup = '#favorite-added';
      }
      updateBadgeCount(favoriteBadges, favorites.size);
      return;
    }

    const priceText = card.querySelector('.product-card__price')?.textContent;
    const price = Number.parseFloat(priceText?.replace(/[^\d,.]/g, '').replace(',', '.'));
    if (!Number.isFinite(price) || price < 0) {
      window.showError(cartError);
      return;
    }
    clearError();
    activeCartItem = cart.get(key) ?? {...product, price, amount: 0};
    activeCartItem.amount += 1;
    cart.set(key, activeCartItem);
    fillProductPopup(cartPopup, product);
    selection.open = false;
    updateCart();
    button.dataset.popup = '#cart-added';
  });

  cartPopup.addEventListener('click', (event) => {
    const quantity = event.target.closest('[data-cart-quantity]');
    if (quantity && activeCartItem) {
      const amount = activeCartItem.amount + Number(quantity.dataset.cartQuantity);
      if (!Number.isSafeInteger(amount) || amount < 1) return;
      activeCartItem.amount = amount;
      if (quantity === decrease && activeCartItem.amount === 1) {
        cartPopup.querySelector('[data-cart-quantity="1"]').focus();
      }
      updateCart();
    }
  });

  amountInput.addEventListener('input', () => {
    const amount = amountInput.valueAsNumber;
    if (!activeCartItem || !/^\d+$/.test(amountInput.value) || !amountInput.validity.valid || !Number.isSafeInteger(amount)) return;
    activeCartItem.amount = amount;
    updateCart(false);
  });

  function resetAmountInput() {
    if (activeCartItem) amountInput.value = activeCartItem.amount;
  }

  amountInput.addEventListener('blur', resetAmountInput);
  amountInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      resetAmountInput();
    }
  });
}

initProductPreview();
