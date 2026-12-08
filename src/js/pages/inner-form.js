const vacancyPopup = document.querySelector('#vacancy-application');

if (vacancyPopup) {
  const title = vacancyPopup.querySelector('[data-vacancy-title]');
  const field = vacancyPopup.querySelector('[data-vacancy-value]');
  document.addEventListener('beforePopupOpen', ({detail: {popup}}) => {
    if (popup.targetOpen.element !== vacancyPopup) return;
    const form = field.form;
    const vacancy = popup.triggerButton?.dataset.vacancy ?? '';
    form.reset();
    form.querySelector('[data-inner-form-status]').hidden = true;
    title.textContent = vacancy;
    field.value = vacancy;
  });
}

document.querySelectorAll('[data-inner-form]').forEach((form) => {
  const status = form.querySelector('[data-inner-form-status]');
  form.addEventListener('submit', (event) => {
    if (form.getAttribute('action')) return;
    event.preventDefault();
    status.textContent = 'В предпросмотре отправка недоступна. Форма будет отправляться после подключения CMS.';
    status.hidden = false;
  });
  form.addEventListener('input', () => {
    status.hidden = true;
  });
});
