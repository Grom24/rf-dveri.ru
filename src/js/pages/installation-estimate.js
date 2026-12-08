const estimate = document.querySelector('[data-estimate]');
const currency = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
});

if (estimate) {
  const total = estimate.querySelector('[data-estimate-total]');
  const summary = document.querySelector('[data-measure-estimate]');
  const summaryValue = summary.querySelector('[data-measure-estimate-value]');
  const summaryLabel = summary.querySelector('[data-measure-estimate-label]');
  const submit = estimate.querySelector('[data-estimate-submit]');
  let estimateTotal = 0;
  estimate.querySelector('[data-estimate-group="true"]').open = true;
  const rows = Array.from(estimate.querySelectorAll('[data-estimate-row]'), (row) => ({
    input: row.querySelector('input'),
    price: Number(row.dataset.price),
    sum: row.querySelector('[data-estimate-sum]'),
    decrease: row.querySelector('[data-estimate-step="-1"]'),
    increase: row.querySelector('[data-estimate-step="1"]'),
  }));

  function quantity(input) {
    return Math.max(0, Math.min(Number(input.max), Math.trunc(input.valueAsNumber || 0)));
  }

  function update() {
    estimateTotal = 0;
    rows.forEach(({input, price, sum, decrease, increase}) => {
      const amount = quantity(input);
      const lineTotal = amount * price;
      sum.textContent = currency.format(lineTotal);
      decrease.disabled = amount === 0;
      increase.disabled = amount === Number(input.max);
      estimateTotal += lineTotal;
    });
    total.textContent = currency.format(estimateTotal);
  }

  rows.forEach(({input, decrease, increase}) => {
    input.addEventListener('input', update);
    input.addEventListener('change', () => {
      input.value = quantity(input);
      update();
    });

    decrease.addEventListener('click', () => {
      input.value = quantity(input) - 1;
      if (input.value === '0') input.focus();
      update();
    });
    increase.addEventListener('click', () => {
      input.value = quantity(input) + 1;
      if (input.value === input.max) input.focus();
      update();
    });
  });

  document.addEventListener('afterPopupOpen', ({detail: {popup}}) => {
    if (!popup.targetOpen.element.contains(summary)) return;

    const fromEstimate = popup.triggerButton === submit;
    summary.hidden = !fromEstimate;
    summaryValue.disabled = !fromEstimate;
    summaryLabel.textContent = fromEstimate ? currency.format(estimateTotal) : '';
    summaryValue.value = fromEstimate ? estimateTotal : '';
  });

  update();
}
