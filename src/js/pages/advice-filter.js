const filter = document.querySelector('[data-story-filter]');

if (filter) {
  const categories = filter.querySelector('[data-story-categories]');
  const buttons = [...categories.querySelectorAll('[data-story-category]')];
  const stories = filter.querySelectorAll('[data-topic]');
  const empty = filter.querySelector('[data-story-empty]');
  const archive = filter.querySelector('[data-story-archive]');
  const archiveLink = archive.href;

  function render() {
    const query = new URL(window.location.href).searchParams.get('category') ?? '';
    const category = buttons.some((button) => button.dataset.storyCategory === query) ? query : '';
    let hasMatches = false;

    buttons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.storyCategory === category));
    });
    stories.forEach((story) => {
      story.hidden = category !== '' && story.dataset.topic !== category;
      hasMatches ||= !story.hidden;
    });
    empty.hidden = hasMatches;
    archive.hidden = !hasMatches;
    const next = new URL(archiveLink);
    if (category) next.searchParams.set('category', category);
    archive.href = next.toString();
  }

  function select(category) {
    const url = new URL(window.location.href);
    if (category) url.searchParams.set('category', category);
    else url.searchParams.delete('category');
    if (url.href !== window.location.href) history.pushState(null, '', url);
    render();
  }

  categories.hidden = false;
  buttons.forEach((button) => {
    button.addEventListener('click', () => select(button.dataset.storyCategory));
  });
  filter.querySelector('[data-story-reset]').addEventListener('click', () => {
    select('');
    buttons[0].focus();
  });
  window.addEventListener('popstate', render);
  render();
}
