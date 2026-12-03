document.addEventListener('submit', (event) => {
  const form = event.target.closest('form[data-request-preview]');
  if (!form) return;

  event.preventDefault();
  const status = form.querySelector('[data-request-status]');
  status.textContent = 'Данные проверены. Отправка будет доступна после подключения формы к сайту.';
  status.scrollIntoView({block: 'nearest'});
});

document.addEventListener('input', (event) => {
  const form = event.target.closest('form[data-request-preview]');
  if (form) form.querySelector('[data-request-status]').textContent = '';
});
