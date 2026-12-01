import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { posix as path } from 'node:path';
import Ajv from 'ajv';
import MarkdownIt from 'markdown-it';
import { parse as yaml } from 'yaml';
import { documentPage, treePage, leafPage, indexPage, movedPage, relative } from '../src/templates/pages.mjs';
import { featureVisual, scenarioVisual, visualExamples } from '../src/templates/feature-visuals.mjs';

const check = process.argv.includes('--check');
const read = filename => readFile(filename, 'utf8');
const readYaml = async filename => yaml(await read(filename));
const { released, preview, previousAddresses = [] } = await readYaml('inventory/editions.yaml');
const editions = [released, preview];
const editionById = new Map(editions.map(edition => [edition.id, edition]));
const editionDirectory = edition => edition === preview ? 'preview' : `editions/${edition.id}`;
const indexFor = edition => path.join(editionDirectory(edition), 'a-z', 'index.html');
const sourceConfigs = await readYaml('inventory/sources.yaml');
const predicates = await readYaml('schema/relation-types.yaml');
const validate = new Ajv({ allErrors: true }).compile(JSON.parse(await read('schema/topic.schema.json')));
const topics = new Map();
const edges = new Map();
const outputs = new Map();
const canonical = new Map();
const key = (edition, id) => `${edition}:${id}`;
const getTopic = (edition, id) => topics.get(key(edition, id));

function demand(condition, message) {
  if (!condition) throw new Error(message);
}

const sources = Object.fromEntries(Object.entries(sourceConfigs).map(([id, config]) => {
  const { label, type, symbol, path: file, lines } = config;
  const evidenceEdition = editionById.get(config.edition ?? released.id);
  demand(evidenceEdition, `Unknown source edition: ${id}`);
  if (type !== 'guide') {
    demand(['server', 'test', 'design'].includes(type) && file && /^L\d+(?:-L\d+)?$/.test(lines) && symbol,
      `Invalid pinned source: ${id}`);
  }
  const url = type === 'guide' ? config.url
    : `https://github.com/milvus-io/milvus/blob/${evidenceEdition.serverRevision}/${file}#${lines}`;
  demand(URL.canParse(url) && new URL(url).protocol === 'https:', `Invalid source URL: ${id}`);
  return [id, { id, label, type, url, ...(symbol ? { symbol, edition: evidenceEdition.id, revision: evidenceEdition.serverRevision } : {}) }];
}));

for (const edition of editions) {
  const namespace = editionDirectory(edition);
  const rootDir = path.join('handbook', namespace);
  const files = (await readdir(rootDir, { recursive: true })).filter(file => file.endsWith('.md')).sort();
  for (const file of files) {
    const filename = path.join(rootDir, file);
    const original = await read(filename);
    const parts = /^---\n([\s\S]+?)\n---\n+([\s\S]+)$/.exec(original);
    demand(parts, `Missing front matter: ${filename}`);
    const [, front, body] = parts;
    const topic = yaml(front);
    demand(validate(topic), `${filename}: ${JSON.stringify(validate.errors)}`);
    demand(topic.edition === edition.id, `Edition mismatch: ${filename}`);
    demand(!getTopic(edition.id, topic.id), `Duplicate topic: ${topic.id}`);
    const isBranch = topic.kind === 'branch';
    demand((path.basename(file) === 'README.md') === isBranch, `Unexpected topic file: ${file}`);
    if (topic.parent) {
      const slug = isBranch ? path.basename(path.dirname(file)) : path.basename(file, '.md');
      demand(slug === topic.id, `Topic ID and filename differ: ${file}`);
    }
    const directory = isBranch ? path.dirname(file) : file.slice(0, -3);
    const html = topic.parent ? path.join(namespace, directory, 'index.html') : edition === preview ? 'preview/index.html' : 'index.html';
    const markdown = path.join('raw', namespace, file);
    topics.set(key(edition.id, topic.id), { ...topic, file, filename, original, front, body, html, markdown, incoming: [] });
  }
  const root = getTopic(edition.id, 'milvus');
  demand(root && !root.parent && root.kind === 'branch', `Missing Milvus root: ${edition.id}`);
}

function lineage(topic) {
  const sequence = [topic];
  while (topic.parent) {
    const parent = getTopic(topic.edition, topic.parent);
    demand(parent?.kind === 'branch', `Missing parent branch: ${topic.parent}`);
    demand(!sequence.includes(parent), `Parent cycle at ${parent.id}`);
    demand(path.dirname(topic.file) === path.dirname(parent.file) ||
      (topic.kind === 'branch' && path.dirname(path.dirname(topic.file)) === path.dirname(parent.file)),
      `Topic directory differs from parent path: ${topic.file}`);
    sequence.unshift(parent);
    topic = parent;
  }
  demand(topic === getTopic(topic.edition, 'milvus'), `Orphan: ${sequence.at(-1).id}`);
  return sequence;
}

function checkReview(review, editionId, evidence, label) {
  demand(review.status !== 'pending', `Review pending: ${label}`);
  demand(review.revision === editionById.get(editionId).serverRevision, `Stale review revision: ${label}`);
  demand(evidence.some(id => sources[id].edition === editionId && sources[id].revision === review.revision &&
    ['server', 'test'].includes(sources[id].type)), `Missing edition-pinned evidence: ${label}`);
}

for (const topic of topics.values()) {
  topic.lineage = lineage(topic);
  topic.trail = topic.lineage.map(ancestor => ancestor.title);
  for (const id of topic.sources ?? []) demand(Object.hasOwn(sources, id), `Unknown source: ${id}`);
  if (topic.kind === 'leaf') checkReview(topic.review, topic.edition, topic.sources, topic.filename);
  for (const relation of topic.relationships ?? []) {
    const { id, target, targetEdition = topic.edition, editionLabel, predicate, evidence } = relation;
    const destination = getTopic(targetEdition, target);
    const crossing = targetEdition !== topic.edition;
    demand(!edges.has(id), `Duplicate relationship: ${id}`);
    demand(destination && destination !== topic, `Unknown relationship target: ${targetEdition}/${target}`);
    demand(crossing ? editionLabel === editionById.get(targetEdition).label : !editionLabel,
      `Unlabeled or mismatched edition crossing: ${id}`);
    demand(Object.hasOwn(predicates, predicate), `Invalid predicate: ${predicate}`);
    demand(evidence.every(id => Object.hasOwn(sources, id)), `Unknown relationship citation: ${id}`);
    checkReview(relation.review, topic.edition, evidence, id);
    const edge = {
      ...relation, edition: topic.edition, targetEdition, from: topic.id,
    };
    edges.set(id, edge);
    destination.incoming.push(edge);
  }
}

const md = new MarkdownIt({ html: true });
function headingId(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
}
md.renderer.rules.heading_open = (tokens, index, options, env, renderer) => {
  tokens[index].attrSet('id', headingId(tokens[index + 1].content));
  return renderer.renderToken(tokens, index, options);
};
md.renderer.rules.bullet_list_open = (tokens, index, options, env, renderer) => {
  tokens[index].attrSet('role', 'list');
  return renderer.renderToken(tokens, index, options);
};
const defaultLink = md.renderer.rules.link_open ?? ((tokens, index, options, env, renderer) =>
  renderer.renderToken(tokens, index, options));
const topicByMarkdown = new Map([...topics.values()].map(topic => [topic.filename, topic]));
md.renderer.rules.link_open = (tokens, index, options, env, renderer) => {
  const href = tokens[index].attrGet('href');
  tokens[index].attrJoin('class', 'link');
  if (!href.startsWith('https://')) {
    const [local, fragment] = href.split('#');
    const target = local ? topicByMarkdown.get(path.normalize(path.join(path.dirname(env.filename), local))) : env;
    demand(target, `Broken Markdown link in ${env.filename}: ${href}`);
    const linkText = tokens[index + 1].content;
    demand(target.edition === env.edition || linkText.includes(editionById.get(target.edition).label),
      `Unlabeled Markdown edition crossing in ${env.filename}: ${href}`);
    tokens[index].attrSet('href', (local ? relative(env.html, target.html) : '') + (fragment ? `#${fragment}` : ''));
  }
  return defaultLink(tokens, index, options, env, renderer);
};

function block(body, name, text) {
  const start = `<!-- qrh:${name}:start -->`;
  const end = `<!-- qrh:${name}:end -->`;
  const before = body.indexOf(start);
  const after = body.indexOf(end);
  demand(before >= 0 && after > before && body.lastIndexOf(start) === before &&
    body.lastIndexOf(end) === after, `Expected exactly one ${name} block`);
  return body.slice(0, before) + start + '\n' + text + '\n' + end + body.slice(after + end.length);
}

function sourceLink(id) {
  const { label, url } = sources[id];
  return `[${label}](${url})`;
}

function prepareDecision(topic) {
  const { question, answer, evidence } = topic.decision;
  demand(evidence.every(id => Object.hasOwn(sources, id)), `Unknown answer evidence in ${topic.file}`);
  checkReview(topic.review, topic.edition, evidence, `opening answer in ${topic.filename}`);
  const inline = md.parseInline(answer, topic)[0].children;
  const related = [...topic.relationships.map(edge => edges.get(edge.id)), ...topic.incoming];
  const connections = new Set();
  for (const token of inline) {
    demand(['text', 'code_inline', 'link_open', 'link_close'].includes(token.type), `Invalid answer markup in ${topic.file}`);
    if (token.type === 'code_inline') demand(/^[a-z_][a-z0-9_.-]*$/i.test(token.content), `Expected an identifier in ${topic.file}`);
    if (token.type !== 'link_open') continue;
    const href = token.attrGet('href');
    const target = topicByMarkdown.get(path.join(path.dirname(topic.filename), href));
    const matches = related.filter(edge => target && target !== topic && (
      (edge.edition === target.edition && edge.from === target.id) ||
      (edge.targetEdition === target.edition && edge.target === target.id)));
    demand(matches.length, `Opening answer must link to a reviewed relationship in ${topic.file}: ${href}`);
    for (const edge of matches) connections.add(edge.id);
  }
  demand(connections.size, `Missing opening answer connection in ${topic.file}`);
  topic.opening = {
    question, answer: inline.map(token => token.content).join(''),
    relationships: [...connections], evidence: evidence.map(id => sources[id]),
  };
  return md.renderer.renderInline(inline, md.options, topic);
}

function relationMarkdown(topic, edge, direction) {
  const id = direction === 'forward' ? edge.target : edge.from;
  const other = getTopic(direction === 'forward' ? edge.targetEdition : edge.edition, id);
  const title = other.title + (other.edition === topic.edition ? '' : ` · ${editionById.get(other.edition).label}`);
  const link = relative(topic.filename, other.filename);
  return `- **${predicates[edge.predicate][direction]} →** [${title}](${link})\n\n` +
    `  ${edge.explanation} ${edge.condition}\n\n  ${edge.evidence.map(sourceLink).join(' · ')}`;
}

// Index authored sections. Generated backlinks may describe behavior in a different edition.
function identifierSections(tokens) {
  const sections = [];
  let section = { title: '', anchor: 'page-heading', terms: new Set() };
  sections.push(section);
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].type === 'heading_open') {
      const title = tokens[i + 1].content;
      if (title === 'Connections' || title === 'Sources') break;
      section = { title, anchor: headingId(title), terms: new Set() };
      sections.push(section);
    }
    let inLink = false;
    for (const child of tokens[i].children ?? []) {
      if (child.type === 'link_open') inLink = true;
      if (child.type === 'link_close') inLink = false;
      if (inLink) continue;
      if (child.type === 'code_inline') section.terms.add(child.content);
      if (child.type === 'text') {
        for (const [word] of child.content.matchAll(/\b[A-Za-z][A-Za-z0-9]*(?:[._][A-Za-z0-9]+)*\b/g)) {
          if (/[._]|[a-z][A-Z]/.test(word) || /^[A-Z][A-Z0-9]+$/.test(word)) section.terms.add(word);
        }
      }
    }
  }
  return sections.filter(section => section.terms.size).map(({ title, anchor, terms }) => ({
    title, anchor, terms: [...terms],
  }));
}

function renderLeaf(topic, tokens) {
  const render = part => md.renderer.render(part, md.options, topic);
  const exampleHeading = Object.hasOwn(visualExamples, topic.id) ? visualExamples[topic.id] : 'Example';
  const limits = tokens.findIndex((token, i) => token.type === 'heading_open' && tokens[i + 1].content === 'Limits');
  const example = tokens.findIndex((token, i) =>
    token.type === 'heading_open' && tokens[i + 1].content === exampleHeading);
  const end = tokens.findIndex((token, i) => i > example && token.type === 'heading_open' && token.tag === 'h2');
  demand(limits >= 0 && example > limits && end > example, `Missing limits or walkthrough section in ${topic.file}`);
  const interactive = Object.hasOwn(visualExamples, topic.id);
  const transcript = render(tokens.slice(example + 3, end));

  return {
    lead: render(tokens.slice(0, limits)),
    limits: render(tokens.slice(limits, example)),
    visual: interactive ? featureVisual(topic.id, transcript) : scenarioVisual(transcript),
    interactive,
    article: render(tokens.slice(end)),
  };
}

const branchOrder = ['data-types', 'collections-schema', 'operations', 'indexes-retrieval', 'data-lifecycle', 'deploy-operate', 'tools-integrations'];
const leaves = [...topics.values()].filter(topic => topic.kind === 'leaf');
const operationsOrder = ['insert', 'upsert', 'delete', 'get', 'search', 'query'];
const question = {
  title: 'Can a timestamp determine when an individual row disappears from search?',
  links: [
    { topic: getTopic(released.id, 'timestamptz'), label: 'See the time-zone diagram' },
    { topic: getTopic(released.id, 'entity-ttl'), label: 'Trace row expiry' },
  ],
};
function switchFor(edition, id) {
  const other = edition === released ? preview : released;
  if (!id) return { page: indexFor(other), label: other === preview ? 'Preview A–Z' : 'Released A–Z' };
  const match = id && id !== 'milvus' ? getTopic(other.id, id) : null;
  return {
    page: match?.html ?? getTopic(other.id, 'milvus').html,
    label: match ? other.label : other === preview ? 'Preview index' : 'Released index',
  };
}

for (const topic of topics.values()) {
  const edition = editionById.get(topic.edition);
  const root = getTopic(edition.id, 'milvus');
  let introduction = `# ${topic.title}\n\n${edition.label}\n\n${topic.summary}`;
  let answerHtml;
  if (topic.kind === 'leaf') {
    answerHtml = prepareDecision(topic);
    const { question, answer, evidence } = topic.decision;
    introduction += `\n\n## ${question}\n\n${answer}\n\n${evidence.map(sourceLink).join(' · ')}`;
  }
  let body = block(topic.body, 'intro', introduction);
  const children = [...topics.values()].filter(child => child.edition === topic.edition && child.parent === topic.id);
  const ordering = topic === root ? branchOrder : topic.id === 'operations' ? operationsOrder : null;
  if (ordering) children.sort((a, b) => ordering.indexOf(a.id) - ordering.indexOf(b.id));
  const groups = topic.groups?.map(({ title, topics: ids }) => ({
    title, children: ids.map(id => children.find(child => child.id === id)),
  }));
  if (groups) {
    const members = groups.flatMap(group => group.children);
    demand(members.every(Boolean) && members.length === children.length && new Set(members).size === children.length,
      `Groups must list each child exactly once: ${topic.id}`);
  }
  if (topic.kind === 'branch') {
    demand(children.length, `Empty branch: ${topic.id}`);
    const links = members => members.map(child => `- [${child.title}](${relative(topic.file, child.file)}) — ${child.summary}`).join('\n');
    const contents = groups ? groups.map(group => `## ${group.title}\n\n${links(group.children)}`).join('\n\n') : links(children);
    body = block(body, 'children', contents);
  } else {
    const relationships = [
      ...topic.relationships.map(edge => relationMarkdown(topic, edges.get(edge.id), 'forward')),
      ...topic.incoming.map(edge => relationMarkdown(topic, edge, 'inverse')),
    ];
    body = block(body, 'connections', `## Connections\n\n${relationships.join('\n\n')}`);
    const observed = topic.review.status === 'observed on build';
    const baseline = edition === preview
      ? `master revision [${topic.review.revision}](https://github.com/milvus-io/milvus/commit/${topic.review.revision})`
      : `Milvus ${edition.id}${observed ? '' : ' sources'}`;
    const review = `${observed ? 'Observed on' : 'Reviewed against'} ${baseline} on ${topic.review.date}.`;
    body = block(body, 'sources', `## Sources\n\n${review}\n\n` + topic.sources.map(id => `- ${sourceLink(id)}`).join('\n'));
  }
  const materialized = `---\n${topic.front}\n---\n\n${body}`;
  canonical.set(topic.filename, materialized);
  outputs.set(topic.markdown, materialized);
  const article = body.replace(/^<!-- qrh:intro:start -->[\s\S]*?<!-- qrh:intro:end -->\n*/, '')
    .replace(/^<!-- qrh:.* -->\n?/gm, '').trim();
  const tokens = md.parse(article, topic);
  const parsed = tokens.flatMap(token => [token, ...(token.children ?? [])]);
  for (const token of parsed) {
    demand(!['fence', 'code_block', 'html_inline', 'html_block'].includes(token.type), `Executable snippet or raw HTML in ${topic.file}`);
    if (token.type === 'code_inline') {
      demand(/^[a-z_][a-z0-9_.-]*$/i.test(token.content), `Expected an identifier in ${topic.file}`);
    }
  }
  const leaf = topic.kind === 'leaf' ? renderLeaf(topic, tokens) : null;
  if (leaf) {
    // Prefer the detailed limits section when an identifier also appears in the opening answer.
    const { question, answer } = topic.decision;
    topic.identifierSections = [...identifierSections(tokens), ...identifierSections(md.parse(`## ${question}\n\n${answer}`, topic))];
  }
  const pageBody = topic.kind === 'branch'
    ? treePage(topic, children, groups, topic.lineage, edition === released ? question : null)
    : leafPage(topic, topic.lineage, edition, { ...leaf, answerHtml, answerId: headingId(topic.decision.question) });
  outputs.set(topic.html, documentPage({
    page: topic.html, title: topic.parent || edition === preview ? topic.title : 'Quick Reference Handbook',
    summary: topic.summary, body: pageBody, edition, home: root.html, index: indexFor(edition),
    switchEdition: switchFor(edition, topic.id), hasVisual: Boolean(leaf?.visual), interactive: leaf?.interactive,
  }));
}

const entries = [...topics.values()].map(topic => ({
  id: topic.id, parent: topic.parent, kind: topic.kind, title: topic.title, definition: topic.summary,
  edition: topic.edition, aliases: topic.aliases ?? [], trail: topic.trail,
  html: topic.html, markdown: topic.markdown,
  ...(topic.review ? {
    applicability: topic.applicability,
    decision: topic.opening,
    verification: topic.review,
    sources: topic.sources.map(id => sources[id]),
    outgoing: topic.relationships.map(edge => edge.id),
    incoming: topic.incoming.map(edge => edge.id),
  } : {}),
}));
const relationships = [...edges.values()].map(edge => ({
  ...edge, labels: predicates[edge.predicate], evidence: edge.evidence.map(id => sources[id]),
  targetAvailability: { status: 'published' },
}));
const editionEntries = editions.map(edition => ({
  ...edition, html: getTopic(edition.id, 'milvus').html, markdown: getTopic(edition.id, 'milvus').markdown,
  index: indexFor(edition),
}));
outputs.set('catalog.json', JSON.stringify({ schemaVersion: 1, editions: editionEntries, topics: entries, relationships }, null, 2) + '\n');
const searchEntries = leaves.map(topic => ({
  title: topic.title, definition: topic.summary, aliases: topic.aliases, trail: topic.trail,
  applicability: topic.applicability, sections: topic.identifierSections,
  edition: topic.edition, editionLabel: editionById.get(topic.edition).label, html: topic.html,
}));
outputs.set('assets/search-data.js', `window.qrhSearch = ${JSON.stringify(searchEntries)};\n`);
for (const edition of editions) {
  const root = getTopic(edition.id, 'milvus');
  const index = indexFor(edition);
  const topicsInEdition = leaves.filter(topic => topic.edition === edition.id)
    .sort((a, b) => a.title.localeCompare(b.title, 'en'));
  outputs.set(index, documentPage({
    page: index, title: 'A–Z', summary: `${edition.label} features by name.`,
    body: indexPage(index, root, topicsInEdition), edition, home: root.html, index, switchEdition: switchFor(edition),
  }));
}
for (const { file, id } of previousAddresses) {
  demand(typeof file === 'string' && file.endsWith('.md') && !file.startsWith('.') &&
    !path.isAbsolute(file) && path.normalize(file) === file, `Invalid previous file: ${file}`);
  const topic = getTopic(released.id, id);
  const directory = editionDirectory(released);
  const page = path.join(directory, file.endsWith('/README.md') ? path.dirname(file) : file.slice(0, -3), 'index.html');
  const markdown = path.join('raw', directory, file);
  demand(topic && !outputs.has(page) && !outputs.has(markdown), `Invalid previous address: ${file}`);
  outputs.set(page, movedPage(page, topic));
  outputs.set(markdown, `# ${topic.title}\n\nContinue to [${topic.title}](${relative(markdown, topic.markdown)}).\n`);
}
for (const filename of ['qrh.css', 'qrh.js', 'feature-visuals.css', 'feature-visuals.js', 'favicon.png']) {
  outputs.set(`assets/${filename}`, await readFile(`src/assets/${filename}`));
}
for (const [family, font] of [
  ['@fontsource-variable/instrument-sans', 'instrument-sans-latin-wght-normal.woff2'],
  ['@fontsource/dm-mono', 'dm-mono-latin-400-normal.woff2'],
]) {
  outputs.set(`assets/${font}`, await readFile(`node_modules/${family}/files/${font}`));
  outputs.set(`assets/${path.basename(family)}-OFL.txt`, await read(`node_modules/${family}/LICENSE`));
}

for (const [filename, content] of [...outputs].filter(([filename]) => filename.endsWith('.html'))) {
  for (const [, href] of content.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (href.startsWith('https://')) continue;
    const [file, fragment] = href.split('#');
    const target = file ? path.normalize(path.join(path.dirname(filename), file)) : filename;
    demand(outputs.has(target), `Broken HTML link in ${filename}: ${href}`);
    if (fragment) demand(String(outputs.get(target)).includes(`id="${fragment}"`), `Broken fragment in ${filename}: ${href}`);
  }
}
for (const topic of entries) {
  demand(outputs.has(topic.html) && outputs.has(topic.markdown), `Broken catalog link: ${topic.id}`);
}
for (const [filename, content] of outputs) {
  if (!filename.endsWith('.md')) continue;
  const body = content.replace(/^---\n[\s\S]+?\n---\n/, '');
  for (const token of md.parse(body).flatMap(token => token.children ?? [])) {
    if (token.type !== 'link_open') continue;
    const href = token.attrGet('href');
    if (href.startsWith('https://')) continue;
    const [file] = href.split('#');
    const target = file ? path.normalize(path.join(path.dirname(filename), file)) : filename;
    demand(outputs.has(target), `Broken raw link in ${filename}: ${href}`);
  }
}

if (check) {
  const siteFiles = await readdir('site', { recursive: true, withFileTypes: true });
  for (const entry of siteFiles.filter(entry => entry.isFile())) {
    const file = path.relative('site', path.join(entry.parentPath, entry.name));
    if (file.split('/').includes('.taste-skill') || entry.name === '.DS_Store') continue;
    demand(outputs.has(file), `Unexpected generated file: site/${file}`);
  }
}

const generated = new Map([...canonical, ...[...outputs].map(([file, content]) => [`site/${file}`, content])]);
for (const [file, content] of generated) {
  const bytes = Buffer.isBuffer(content) ? content : Buffer.from(content);
  if (check) {
    const existing = await readFile(file).catch(error => error.code === 'ENOENT' ? null : Promise.reject(error));
    demand(existing?.equals(bytes), `Generated output drift: ${file}. Run npm run build.`);
  } else {
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, bytes);
  }
}
console.log(`${check ? 'Checked' : 'Built'} ${leaves.filter(topic => topic.edition === released.id).length} released leaves, ${leaves.filter(topic => topic.edition === preview.id).length} preview leaves, ${topics.size - leaves.length} branches, and ${edges.size} relationships.`);
