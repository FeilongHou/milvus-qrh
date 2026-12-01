import { posix as path } from 'node:path';

export function relative(from, to) {
  return path.relative(path.dirname(from), to);
}

export function escape(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]));
}

function nodeName(topic) {
  return topic.parent === 'data-types' && /^[A-Z][A-Z0-9_]*$/.test(topic.title) ? ' code-name' : '';
}

function node(topic, text = topic.title) {
  const nameClass = nodeName(topic);
  const label = nameClass ? escape(text).replaceAll('_', '_<wbr>') : escape(text);
  return `<span class="node-label${nameClass}" style="view-transition-name: feature-${topic.id}">${label}</span>`;
}

function featureList(page, topics, parents) {
  return `<ul class="feature-list" role="list">${topics.map(topic => `
    <li><a class="feature-row" href="${relative(page, topic.html)}">
      ${node(topic)}
      <span class="feature-description">${escape(parents ? topic.trail.slice(0, -1).join(' / ') : topic.summary)}</span>
      <span class="row-arrow" aria-hidden="true">↗</span>
    </a></li>`).join('')}
  </ul>`;
}

function breadcrumbs(page, trail) {
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol role="list">${trail.map((topic, index) => {
    const current = index === trail.length - 1;
    return current
      ? `<li aria-current="page">${escape(topic.title)}</li>`
      : `<li><a class="link" href="${relative(page, topic.html)}">${escape(topic.title)}</a></li>`;
  }).join('')}</ol></nav>`;
}

export function treePage(topic, children, groups, trail, question) {
  const isHome = !topic.parent;
  return `${breadcrumbs(topic.html, trail)}
  <div class="tree-hero">${isHome ? `
    <header class="tree-intro">
      <h1 id="page-heading" tabindex="-1">${topic.edition === 'preview' ? escape(topic.title) : 'Quick Reference Handbook'}</h1>
      <p>${escape(topic.summary)}</p>
    </header>` : ''}
    <div class="tree${groups ? ' grouped-tree' : ''}">
      <div class="tree-parent">
        ${isHome
          ? `<p class="tree-title">${node(topic, 'Milvus')}</p>`
          : `<h1 id="page-heading" tabindex="-1">${node(topic)}</h1>`}
      </div>
      <nav class="tree-children" aria-label="${escape(topic.title)} features">
        ${groups ? groups.map(group => `<div class="feature-group">
          <h2>${escape(group.title)}</h2>
          ${featureList(topic.html, group.children)}
        </div>`).join('') : featureList(topic.html, children)}
      </nav>
    </div>
  </div>${isHome && question ? `
  <section class="question" aria-labelledby="question-heading">
    <h2 id="question-heading">${escape(question.title)}</h2>
    <div class="question-links">${question.links.map(({ topic: target, label }) =>
      `<a class="link" href="${relative(topic.html, target.html)}">${escape(label)} <span aria-hidden="true">↗</span></a>`).join('')}</div>
  </section>` : ''}`;
}

export function leafPage(topic, trail, edition, { article, visual, limits, lead, answerHtml, answerId }) {
  return `${breadcrumbs(topic.html, trail)}
  <article class="reading${visual ? ' feature-article' : ''}">
    <header class="leaf-header">
      <p class="edition-label">${escape(edition.label)}</p>
      <div class="leaf-title">
        <h1 id="page-heading" tabindex="-1">${node(topic)}</h1>
        <a class="link raw-link" href="${relative(topic.html, topic.markdown)}">Read Markdown <span aria-hidden="true">↗</span></a>
      </div>
      <p class="definition">${escape(topic.summary)}</p>${lead ? '\n      ' + lead.trimEnd() : ''}
      <section class="decision" aria-labelledby="${answerId}">
        <h2 id="${answerId}">${escape(topic.decision.question)}</h2>
        <p>${answerHtml}</p>
        <div class="decision-links">
          <a class="link" href="#limits">Limits</a>
          <a class="link" href="#connections">Connections (${topic.relationships.length + topic.incoming.length})</a>
          <details><summary>Answer sources</summary>
            <ul>${topic.opening.evidence.map(source => `<li><a class="link" href="${escape(source.url)}">${escape(source.label)}</a></li>`).join('')}</ul>
          </details>
        </div>
      </section>
    </header>
    ${visual ? `<div class="feature-overview">
      ${visual}
      <aside class="feature-limits" aria-labelledby="limits">${limits}</aside>
    </div>
    <div class="feature-details">${article}</div>` : article}
  </article>`;
}

export function indexPage(page, root, topics) {
  return `${breadcrumbs(page, [root, { title: 'A–Z' }])}
  <div class="tree-intro">
    <h1 id="page-heading" tabindex="-1">A–Z</h1>
  </div>
  <nav class="index-list" aria-label="Features by name">
    ${featureList(page, topics, true)}
  </nav>`;
}

export function movedPage(page, topic) {
  const target = relative(page, topic.html);
  const title = escape(topic.title);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="refresh" content="0; url=${escape(target)}">
  <link rel="canonical" href="${escape(target)}">
  <title>${title} · Milvus QRH</title>
</head>
<body><p>Continue to <a href="${escape(target)}">${title}</a>.</p></body>
</html>
`;
}

export function documentPage({ page, title, summary, body, edition, home, index, switchEdition, hasVisual, interactive }) {
  const href = target => relative(page, target);
  return `<!doctype html>
<html lang="en" data-type="software" data-radius="sharp">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="page-type" content="software">
  <meta name="site-kind" content="software">
  <meta name="theme-color" content="#dfdedb">
  <meta name="description" content="${escape(summary)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(summary)}">
  <title>${escape(title)} · Milvus QRH</title>
  <link rel="icon" type="image/png" href="${href('assets/favicon.png')}">
  <link rel="stylesheet" href="${href('assets/qrh.css')}">
  <script src="${href('assets/search-data.js')}" defer></script>
  <script src="${href('assets/qrh.js')}" defer></script>${hasVisual ? `
  <link rel="stylesheet" href="${href('assets/feature-visuals.css')}">` : ''}${interactive ? `
  <script src="${href('assets/feature-visuals.js')}" defer></script>` : ''}
</head>
<body data-edition="${escape(edition.id)}">
<!-- Developer handbook. Stone-blueprint, Instrument Sans, DM Mono, sharp geometry. -->
<header class="masthead">
  <div class="wrap masthead-inner">
    <a href="#main" class="skip-link">Skip to content</a>
    <a class="wordmark" href="${href(home)}"><span class="mark" aria-hidden="true"></span>Milvus QRH</a>
    <form class="feature-search" role="search" action="${href(index)}" hidden>
      <label for="feature-search">Find a feature</label>
      <input id="feature-search" type="search" placeholder="Name, alias or identifier…" autocomplete="off" aria-controls="search-results">
      <div id="search-results" class="search-results" hidden>
        <p id="search-status" role="status"></p>
        <ul role="list"></ul>
      </div>
    </form>
    <nav class="masthead-nav" aria-label="Handbook">
      <a class="link az-link" href="${href(index)}">A–Z</a>
      <span class="edition-switch">
        <span class="edition-label">${escape(edition.label)}</span>
        <a class="link" href="${href(switchEdition.page)}">${escape(switchEdition.label)}</a>
      </span>
    </nav>
  </div>
</header>
<main class="wrap" id="main" tabindex="-1">
${body}
</main>
<footer class="wrap footer">
  <a class="link" href="${href('catalog.json')}">Catalog</a>
  <a class="link" href="${escape(edition.upstream)}">${edition.id === 'preview' ? 'Merged master revision' : `Milvus ${escape(edition.id)} release`}</a>
</footer>
</body>
</html>
`;
}
