(() => {
  const selector = 'input[type="tel"][data-phone-mask]';
  const values = new WeakMap();
  const help = 'Введите российский номер из 10 цифр после +7.';
  const digitsOnly = (value) => value.replace(/\D/g, '');

  function parse(value, typing = false) {
    const text = value.trim();
    if (!/^\+?[\d\s()–—-]*$/.test(text)) return null;

    const explicitCode = text.startsWith('+');
    if (explicitCode && !text.startsWith('+7')) return null;

    const digits = digitsOnly(text);
    let prefixLength = explicitCode || (digits.length === 11 && /^[78]/.test(digits)) ? 1 : 0;

    // Одиннадцатая цифра завершает набор номера, начатого с 8 или 7.
    if (typing && explicitCode && digits.length === 12 && /^[78]/.test(digits[1])) {
      prefixLength = 2;
    }

    const national = digits.slice(prefixLength);
    if (national.length > 10) return null;
    return {national, prefixLength};
  }

  function format(national) {
    if (!national) return '';
    let value = '+7 (' + national.slice(0, 3);
    if (national.length > 3) value += ') ' + national.slice(3, 6);
    if (national.length > 6) value += '-' + national.slice(6, 8);
    if (national.length > 8) value += '-' + national.slice(8, 10);
    return value;
  }

  function showError(input, message) {
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');

    const error = input.parentElement.querySelector('[data-phone-error]');
    if (error) error.textContent = message;
  }

  function render(input, national, caret = national.length) {
    values.set(input, national);
    input.value = format(national);
    input.setCustomValidity(national && !/^[3489]\d{9}$/.test(national) ? help : '');

    if (document.activeElement !== input || !national) return;

    let remaining = caret;
    let position = 4;
    while (position < input.value.length && (remaining > 0 || /\D/.test(input.value[position]))) {
      if (/\d/.test(input.value[position])) remaining -= 1;
      position += 1;
    }
    input.setSelectionRange(position, position);
  }

  function previousValue(input) {
    return values.get(input) ?? parse(input.value)?.national ?? '';
  }

  function reject(input, previous) {
    render(input, previous);
    input.setCustomValidity(help);
    showError(input, help);
  }

  document.addEventListener('focusin', ({target}) => {
    if (target.matches(selector) && !values.has(target)) render(target, previousValue(target));
  });

  document.addEventListener('input', (event) => {
    const input = event.target;
    if (!input.matches(selector)) return;

    const previous = values.get(input) ?? '';
    const parsed = parse(input.value, event.inputType === 'insertText');
    if (!parsed) {
      reject(input, previous);
      return;
    }

    let {national} = parsed;
    let caret = Math.max(0, digitsOnly(input.value.slice(0, input.selectionStart)).length - parsed.prefixLength);

    // Удаление рядом со скобкой, пробелом или дефисом удаляет ближайшую цифру.
    if (event.inputType?.startsWith('delete') && national === previous) {
      const backwards = event.inputType.endsWith('Backward');
      const index = backwards ? caret - 1 : caret;
      if (index >= 0 && index < national.length) {
        national = national.slice(0, index) + national.slice(index + 1);
        caret = index;
      }
    }

    render(input, national, caret);
    showError(input, '');
  });

  document.addEventListener('paste', (event) => {
    const input = event.target;
    if (!input.matches(selector) || !event.clipboardData) return;

    const pasted = event.clipboardData.getData('text');
    const parsed = parse(pasted);
    if (!parsed || (parsed.national.length === 10 && !/^[3489]/.test(parsed.national))) {
      event.preventDefault();
      reject(input, previousValue(input));
      return;
    }

    if (parsed.national.length === 10) {
      event.preventDefault();
      render(input, parsed.national);
      showError(input, '');
      input.dispatchEvent(new Event('input', {bubbles: true}));
    }
  });

  document.addEventListener('focusout', ({target}) => {
    if (target.matches(selector)) showError(target, target.validity.customError ? help : '');
  });

  document.addEventListener('invalid', ({target}) => {
    if (target.matches(selector)) showError(target, target.value ? help : 'Введите номер телефона.');
  }, true);

  document.addEventListener('reset', ({target}) => {
    target.querySelectorAll(selector).forEach((input) => {
      values.delete(input);
      input.setCustomValidity('');
      showError(input, '');
    });
  });
})();
