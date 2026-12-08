const list = document.querySelector('[data-review-list]');
const pagination = document.querySelector('[data-review-pagination]');
const reviews = [...list.querySelectorAll('[data-review-entry]')];
const links = [...pagination.querySelectorAll('[data-review-page]')];
const next = pagination.querySelector('[data-review-next]');
const pageSize = 3;
const lastPage = Math.ceil(reviews.length / pageSize);

function render() {
  const url = new URL(window.location.href);
  const requested = Number(url.searchParams.get('page'));
  const current = Number.isInteger(requested) ? Math.max(1, Math.min(lastPage, requested)) : 1;
  reviews.forEach((review, index) => {
    review.hidden = Math.floor(index / pageSize) + 1 !== current;
  });
  links.forEach((link) => {
    if (Number(link.dataset.reviewPage) === current) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  next.hidden = current >= lastPage;
  if (!next.hidden) next.href = '?page=' + (current + 1);
}

pagination.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (link.href !== window.location.href) history.pushState(null, '', link.href);
  render();
  pagination.querySelector('[aria-current="page"]').focus({preventScroll: true});
});

window.addEventListener('popstate', render);
pagination.hidden = lastPage < 2;
render();
