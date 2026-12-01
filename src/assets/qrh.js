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

  function matchTopic(topic, query) {
    const names = [topic.title, ...topic.aliases].map(normalize);
    if (names.includes(query)) return { topic, rank: names[0] === query ? 0 : 1 };
    const section = topic.sections.find(section => section.terms.some(term => normalize(term) === query));
    if (section) {
      const inApplicability = (' ' + normalize(topic.applicability) + ' ').includes(' ' + query + ' ');
      return { topic, section, rank: inApplicability ? 2 : 3 };
    }
    if (names.some(name => name.startsWith(query))) return { topic, rank: 4 };
    const words = normalize(names.join(' ') + ' ' + topic.definition);
    if (query.split(' ').every(word => words.includes(word))) return { topic, rank: 5 };
  }

  function renderSearch() {
    const query = normalize(input.value);
    results.hidden = !query;
    list.replaceChildren();
    if (!query) return;

    const matches = topics.map(topic => matchTopic(topic, query)).filter(Boolean)
      .sort((a, b) => a.rank - b.rank || a.topic.title.localeCompare(b.topic.title, 'en'));
    status.textContent = matches.length ? (matches.length === 1 ? '1 feature' : `${matches.length} features`) : 'No matching features.';
    for (const { topic, section } of matches) {
      const row = document.createElement('li');
      const link = document.createElement('a');
      const detail = document.createElement('small');
      link.href = new URL(topic.html, base);
      if (section) link.hash = section.anchor;
      link.className = 'link';
      link.textContent = topic.title;
      const parents = topic.trail.slice(0, -1).filter(parent => parent !== topic.editionLabel);
      detail.textContent = [...parents, section?.title, topic.editionLabel].filter(Boolean).join(' · ');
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

  // Cross-document transitions require a shared origin. File URLs use native navigation.
  if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
  const transitions = document.createElement('style');
  transitions.textContent = '@view-transition { navigation: auto; }';
  document.head.append(transitions);

  // A navigation can interrupt the animation while the destination still loads.
  window.addEventListener('pageswap', ({ viewTransition }) => {
    viewTransition?.ready.catch(() => {});
  });
  window.addEventListener('pagereveal', event => {
    if (!event.viewTransition) return;
    event.viewTransition.ready.catch(() => {});
    if (!location.hash && window.navigation?.activation?.navigationType === 'push') {
      document.getElementById('page-heading')?.focus({ preventScroll: true });
    }
  });
})();
