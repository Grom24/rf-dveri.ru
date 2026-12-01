import {bodyLockStatus} from './functions.js';

/**
 * Переключает фото в карточках товара по положению курсора над галереей
 */
function initCardGalleries() {
  document.querySelectorAll('[data-card-gallery]').forEach((gallery) => {
    const card = gallery.closest('.product-card');
    const images = gallery.querySelectorAll('.product-card__image');
    const dots = card.querySelectorAll('.product-card__dot');
    if (images.length < 2) return;

    let current = 0;
    const show = (index) => {
      if (index === current) return;
      images[current].classList.remove('is-active');
      dots[current]?.classList.remove('is-active');
      images[index].classList.add('is-active');
      dots[index]?.classList.add('is-active');
      current = index;
    };

    // Слушаем карточку: поверх галереи лежит ссылка на весь блок
    card.addEventListener('mousemove', (e) => {
      const rect = gallery.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) return;
      const index = Math.floor(((e.clientX - rect.left) / rect.width) * images.length);
      show(Math.min(images.length - 1, Math.max(0, index)));
    });
    card.addEventListener('mouseleave', () => show(0));
  });
}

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
  popup.querySelector('details').open = false;
}

function renderSelection(popup, items) {
  const rows = Array.from(items, ({name, amount}) => {
    const item = document.createElement('li');
    item.textContent = amount > 1 ? `${name} × ${amount}` : name;
    return item;
  });
  popup.querySelector('[data-product-items]').replaceChildren(...rows);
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
  const favorites = new Map();
  const cartBadges = document.querySelectorAll('[data-product-count="cart"]');
  const favoriteBadges = document.querySelectorAll('[data-product-count="favorites"]');
  const currency = new Intl.NumberFormat('ru-RU', {style: 'currency', currency: 'RUB', minimumFractionDigits: 0});
  const plural = new Intl.PluralRules('ru-RU');
  const itemLabels = {one: 'товар', few: 'товара', many: 'товаров', other: 'товара'};
  const checkoutNotice = cartPopup.querySelector('[data-preview-checkout-notice]');
  const decrease = cartPopup.querySelector('[data-cart-quantity="-1"]');
  let activeCartItem;

  function updateCart() {
    const {amount, price} = activeCartItem;
    const total = Array.from(cart.values()).reduce((sum, item) => sum + item.amount, 0);
    updateBadgeCount(cartBadges, total);
    cartPopup.querySelector('[data-cart-count]').textContent = `Всего в вашей корзине ${total} ${itemLabels[plural.select(total)]}`;
    cartPopup.querySelector('[data-cart-amount]').textContent = amount;
    cartPopup.querySelector('[data-cart-price]').textContent = currency.format(price * amount);
    decrease.disabled = amount === 1;
    renderSelection(cartPopup, cart.values());
  }

  // Обработчик на странице заполняет окно перед обработчиком data-popup на document.
  page.addEventListener('click', (event) => {
    if (!bodyLockStatus) return;
    const button = event.target.closest('.product-card__cart, .product-card__fav');
    const card = button?.closest('.product-card');
    const title = card?.querySelector('.product-card__name');
    if (!title) return;

    const name = title.textContent.trim();
    const href = title.getAttribute('href');
    const key = card.dataset.productId || (href && href !== '#' ? href : name);
    const image = card.querySelector('.product-card__image.is-active, .product-card__image:only-child');
    const product = {name, image: image?.currentSrc || image?.getAttribute('src')};

    if (button.matches('.product-card__fav')) {
      if (favorites.delete(key)) {
        button.setAttribute('aria-pressed', 'false');
        delete button.dataset.popup;
      } else {
        favorites.set(key, product);
        button.setAttribute('aria-pressed', 'true');
        fillProductPopup(favoritePopup, product);
        renderSelection(favoritePopup, favorites.values());
        button.dataset.popup = '#favorite-added';
      }
      updateBadgeCount(favoriteBadges, favorites.size);
      return;
    }

    const priceText = card.querySelector('.product-card__price')?.textContent;
    const price = Number.parseFloat(priceText?.replace(/[^\d,.]/g, '').replace(',', '.'));
    if (!Number.isFinite(price)) return;
    activeCartItem = cart.get(key) ?? {...product, price, amount: 0};
    activeCartItem.amount += 1;
    cart.set(key, activeCartItem);
    fillProductPopup(cartPopup, product);
    checkoutNotice.textContent = '';
    updateCart();
    button.dataset.popup = '#cart-added';
  });

  cartPopup.addEventListener('click', (event) => {
    const quantity = event.target.closest('[data-cart-quantity]');
    if (quantity && activeCartItem) {
      activeCartItem.amount = Math.max(1, activeCartItem.amount + Number(quantity.dataset.cartQuantity));
      if (quantity === decrease && activeCartItem.amount === 1) {
        cartPopup.querySelector('[data-cart-quantity="1"]').focus();
      }
      updateCart();
    }
    if (event.target.closest('[data-preview-checkout]')) {
      checkoutNotice.textContent = 'Оформление заказа доступно на сайте магазина.';
    }
  });
}

initCardGalleries();
initProductPreview();
