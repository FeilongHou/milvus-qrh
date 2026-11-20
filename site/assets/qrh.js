(() => {
  const form = document.querySelector('.feature-search');
  const input = form.querySelector('input');
  const results = form.querySelector('.search-results');
  const status = form.querySelector('#search-status');
  const list = results.querySelector('ul');
  const base = new URL('../', document.currentScript.src);
  const topics = window.qrhSearch?.filter(topic => topic.edition === document.body.dataset.edition);

  function normalize(text) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function score(topic, query) {
    const names = [topic.title, ...topic.aliases].map(normalize);
    if (names.includes(query)) return names[0] === query ? 0 : 1;
    if (names.some(name => name.startsWith(query))) return 2;
    const words = normalize(names.join(' ') + ' ' + topic.definition);
    return query.split(' ').every(word => words.includes(word)) ? 3 : Infinity;
  }

  function renderSearch() {
    const query = normalize(input.value);
    results.hidden = !query;
    list.replaceChildren();
    if (!query) return;

    const matches = topics.map(topic => ({ topic, rank: score(topic, query) }))
      .filter(match => Number.isFinite(match.rank))
      .sort((a, b) => a.rank - b.rank || a.topic.title.localeCompare(b.topic.title, 'en'));
    status.textContent = matches.length ? (matches.length === 1 ? '1 feature' : `${matches.length} features`) : 'No matching features.';
    for (const { topic } of matches.slice(0, 12)) {
      const row = document.createElement('li');
      const link = document.createElement('a');
      const detail = document.createElement('small');
      link.href = new URL(topic.html, base);
      link.className = 'link';
      link.textContent = topic.title;
      detail.textContent = topic.trail.slice(0, -1).join(' / ') + ' · Released ' + topic.edition;
      link.append(detail);
      row.append(link);
      list.append(row);
    }
  }

  if (topics) {
    form.hidden = false;
    input.addEventListener('input', renderSearch);
    input.addEventListener('focus', renderSearch);
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (list.firstElementChild) list.querySelector('a').click();
    });
    form.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        input.value = '';
        input.focus();
        renderSearch();
      }
      if (event.key === 'ArrowDown' && event.target === input && list.firstElementChild) {
        event.preventDefault();
        list.querySelector('a').focus();
      }
    });
    form.addEventListener('focusout', event => {
      if (!form.contains(event.relatedTarget)) results.hidden = true;
    });
  }

  const expiry = document.getElementById('expiry-steps');
  if (expiry) {
    const steps = [...expiry.children];
    const heading = expiry.previousElementSibling;
    const toolbar = document.createElement('div');
    const trace = document.createElement('button');
    toolbar.className = 'trace-toolbar';
    trace.className = 'trace-button';
    trace.type = 'button';
    trace.textContent = 'Trace expiry';
    trace.setAttribute('aria-controls', expiry.id);
    heading.before(toolbar);
    toolbar.append(heading, trace);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let nextFrame;
    let nextStep;
    function markStep(index) {
      steps[index].dataset.reached = '';
      if (index + 1 < steps.length) {
        nextStep = window.setTimeout(() => markStep(index + 1), 450);
      }
    }

    trace.addEventListener('click', () => {
      window.cancelAnimationFrame(nextFrame);
      window.clearTimeout(nextStep);
      if (reducedMotion.matches) {
        steps.forEach(step => { step.dataset.reached = ''; });
        return;
      }
      steps.forEach(step => { delete step.dataset.reached; });
      // Paint the cleared path before replaying its first segment.
      nextFrame = window.requestAnimationFrame(() => {
        nextFrame = window.requestAnimationFrame(() => markStep(0));
      });
    });
  }

  // The URL, history and restoration stay with the browser.
  window.addEventListener('pagereveal', event => {
    if (event.viewTransition && window.navigation?.activation?.navigationType === 'push') {
      document.getElementById('page-heading')?.focus({ preventScroll: true });
    }
  });
})();
