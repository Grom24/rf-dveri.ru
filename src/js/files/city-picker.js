import {mhzModules} from './modules.js';

const previewStorageKey = 'rf-dveri:preview-city';

function searchKey(value) {
  return value.trim().toLocaleLowerCase('ru').replace(/ё/g, 'е');
}

function initCityPicker() {
  const popup = document.querySelector('#city-select[data-city-preview]');
  if (!popup) return;

  const search = popup.querySelector('[data-city-search]');
  const options = Array.from(popup.querySelectorAll('[data-city]'));
  const groups = popup.querySelectorAll('[data-city-group], [data-city-column], [data-city-section]');
  const empty = popup.querySelector('[data-city-empty]');
  const labels = document.querySelectorAll('[data-city-current]');
  const body = popup.querySelector('.city-popup__body');

  labels.forEach((label) => {
    label.parentElement.dataset.popup = '#city-select';
    label.parentElement.setAttribute('aria-controls', popup.id);
  });
  popup.querySelector('[data-fancybox-close]').setAttribute('data-close', '');

  function filterCities() {
    const query = searchKey(search.value);
    options.forEach((option) => {
      option.parentElement.hidden = !searchKey(option.dataset.city).includes(query);
    });
    groups.forEach((group) => {
      group.hidden = !group.querySelector('li:not([hidden])');
    });
    empty.hidden = options.some((option) => !option.parentElement.hidden);
  }

  function setCity(id, name) {
    options.forEach((option) => {
      option.firstElementChild.setAttribute('aria-pressed', String(option.dataset.city === id));
    });
    labels.forEach((label) => {
      label.textContent = name;
    });
  }

  try {
    const savedId = sessionStorage.getItem(previewStorageKey);
    const savedOption = options.find((option) => option.dataset.city === savedId);
    if (savedOption) setCity(savedId, savedOption.textContent.trim());
  } catch {
    // Выбор работает и без доступа к хранилищу.
  }

  search.addEventListener('input', filterCities);
  search.form.addEventListener('submit', (event) => {
    event.preventDefault();
    const query = searchKey(search.value);
    if (!query) return;
    const matches = options.filter((option) => !option.parentElement.hidden);
    const match = matches.find((option) => searchKey(option.dataset.city) === query)
      ?? (matches.length === 1 ? matches[0] : null);
    match?.firstElementChild.click();
  });
  document.addEventListener('beforePopupOpen', (event) => {
    if (event.detail.popup.targetOpen.element !== popup) return;
    search.value = '';
    filterCities();
    body.scrollTop = 0;
  });

  popup.addEventListener('click', (event) => {
    const option = event.target.closest('[data-city]');
    if (!option) return;

    const id = option.dataset.city;
    const name = option.textContent.trim();
    const accepted = popup.dispatchEvent(new CustomEvent('city:select', {
      bubbles: true,
      cancelable: true,
      detail: {id, name},
    }));
    if (!accepted) return;

    setCity(id, name);
    try {
      sessionStorage.setItem(previewStorageKey, id);
    } catch {
      // Хранилище требуется только для восстановления выбора при переходе.
    }
    mhzModules.popup.close();
  });
}

initCityPicker();
