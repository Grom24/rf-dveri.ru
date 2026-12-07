const formSelector = 'form[data-request-form]';
const attempts = new WeakMap();
const timeoutMs = 10_000;

function fieldError(field) {
  const id = field.getAttribute('aria-describedby');
  const error = id && document.getElementById(id);
  return error?.hasAttribute('data-request-field-error') ? error : null;
}

function clearFieldError(field) {
  const error = fieldError(field);
  if (!error) return;
  error.textContent = '';
  field.removeAttribute('aria-invalid');
}

function setSending(form, sending) {
  const submit = form.querySelector('button[type="submit"]');
  if (sending && form.contains(document.activeElement)) {
    form.closest('.popup')?.querySelector('.contact-popup__close')?.focus({preventScroll: true});
  }
  form.setAttribute('aria-busy', String(sending));
  form.querySelector('[data-request-fields]').disabled = sending;
  submit.disabled = sending;
  submit.querySelector('[data-request-submit-label]').hidden = sending;
  submit.querySelector('[data-request-pending-label]').hidden = !sending;
  form.closest('[data-request-panel]').querySelector('[data-request-announcement]').textContent =
    sending ? 'Отправляем…' : '';
}

function cancelAttempt(form) {
  const attempt = attempts.get(form);
  if (!attempt) return;
  attempts.delete(form);
  attempt.abort();
}

function resetForm(form) {
  cancelAttempt(form);
  setSending(form, false);
  form.reset();
  form.querySelectorAll('[aria-describedby]').forEach(clearFieldError);
  form.querySelector('[data-request-error]').hidden = true;
  form.hidden = false;

  const result = form.closest('[data-request-panel]').querySelector('[data-request-success]');
  result.hidden = true;
  result.querySelector('[data-request-success-phone]').textContent = '';
}

async function sendRequest(transform, data, signal) {
  if (!transform) return false;
  const url = new URL('/udata/webforms/send/', window.location.origin);
  url.searchParams.set('transform', transform);
  const response = await fetch(url, {method: 'POST', body: data, redirect: 'error', signal});
  if (response.status !== 200 || response.redirected) return false;

  const result = document.createElement('template');
  result.innerHTML = await response.text();
  return !!result.content.querySelector('[data-form-result="ok"]') && !result.content.querySelector('error');
}

function showSuccess(form, phone) {
  const result = form.closest('[data-request-panel]').querySelector('[data-request-success]');
  result.querySelector('[data-request-success-phone]').textContent = phone;
  form.hidden = true;
  result.hidden = false;
  result.querySelector('h3').focus();

  // На сайте цели отправляет существующий обработчик Метрики.
  if (typeof window.ymReachGoal !== 'function') return;
  try {
    if (form.dataset.goal) window.ymReachGoal(form.dataset.goal);
    window.ymReachGoal('TheOverallConversionGoal');
  } catch {
    // Ошибка аналитики не меняет результат отправки.
  }
}

document.addEventListener('submit', async (event) => {
  const form = event.target.closest(formSelector);
  if (!form) return;
  event.preventDefault();
  if (form.hidden || attempts.has(form) || !form.reportValidity()) return;

  const data = new FormData(form);
  const error = form.querySelector('[data-request-error]');
  const attempt = new AbortController();
  attempts.set(form, attempt);
  const timer = setTimeout(() => attempt.abort(), timeoutMs);
  error.hidden = true;
  setSending(form, true);

  let accepted = false;
  try {
    accepted = await sendRequest(form.dataset.transform, data, attempt.signal);
  } catch {
    // Сбой сети, перенаправление или таймаут отображаются внутри формы.
  } finally {
    clearTimeout(timer);
  }
  if (attempts.get(form) !== attempt) return;
  attempts.delete(form);
  setSending(form, false);

  if (accepted) showSuccess(form, data.get('data[new][phone]'));
  else {
    error.hidden = false;
    error.focus({preventScroll: true});
    form.querySelector('button[type="submit"]').scrollIntoView({block: 'nearest'});
  }
});

document.addEventListener('invalid', ({target}) => {
  if (!target.closest(formSelector)) return;
  const error = fieldError(target);
  if (!error) return;
  target.setAttribute('aria-invalid', 'true');
  error.textContent = error.dataset.requestFieldError;
}, true);

document.addEventListener('input', ({target}) => {
  const form = target.closest(formSelector);
  if (!form) return;
  clearFieldError(target);
  form.querySelector('[data-request-error]').hidden = true;
});

document.addEventListener('beforePopupOpen', ({detail}) => {
  const popup = detail.popup.targetOpen.element;
  const form = popup.querySelector(formSelector);
  if (!form) return;
  resetForm(form);
  popup.querySelector('.popup__body').scrollTop = 0;
});

document.addEventListener('beforePopupClose', ({detail}) => {
  const form = detail.popup.previousOpen.element?.querySelector(formSelector);
  if (form) cancelAttempt(form);
});
