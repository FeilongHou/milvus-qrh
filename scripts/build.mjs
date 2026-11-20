import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { posix as path } from 'node:path';
import Ajv from 'ajv';
import MarkdownIt from 'markdown-it';
import { parse as yaml } from 'yaml';
import { documentPage, treePage, leafPage, indexPage, movedPage, relative } from '../src/templates/pages.mjs';
import { featureVisual, visualExamples } from '../src/templates/feature-visuals.mjs';

const check = process.argv.includes('--check');
const read = filename => readFile(filename, 'utf8');
const readYaml = async filename => yaml(await read(filename));
const { released: edition, previousAddresses = [] } = await readYaml('inventory/editions.yaml');
const { pending } = await readYaml('inventory/coverage.yaml');
const sourceConfigs = await readYaml('inventory/sources.yaml');
const predicates = await readYaml('schema/relation-types.yaml');
const validate = new Ajv({ allErrors: true }).compile(JSON.parse(await read('schema/topic.schema.json')));
const rootDir = `handbook/editions/${edition.id}`;
const topics = new Map();
const edges = new Map();
const outputs = new Map();
const canonical = new Map();

function demand(condition, message) {
  if (!condition) throw new Error(message);
}

const sources = Object.fromEntries(Object.entries(sourceConfigs).map(([id, config]) => {
  const { label, type, symbol, path: file, lines } = config;
  if (type !== 'guide') {
    demand(['server', 'test', 'design'].includes(type) && file && /^L\d+(?:-L\d+)?$/.test(lines) && symbol,
      `Invalid pinned source: ${id}`);
  }
  const url = type === 'guide' ? config.url
    : `https://github.com/milvus-io/milvus/blob/${edition.serverRevision}/${file}#${lines}`;
  demand(URL.canParse(url) && new URL(url).protocol === 'https:', `Invalid source URL: ${id}`);
  return [id, { id, label, type, url, ...(symbol ? { symbol, revision: edition.serverRevision } : {}) }];
}));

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
  demand(!topics.has(topic.id), `Duplicate topic: ${topic.id}`);
  const isBranch = topic.kind === 'branch';
  demand((path.basename(file) === 'README.md') === isBranch, `Unexpected topic file: ${file}`);
  if (topic.parent) {
    const slug = isBranch ? path.basename(path.dirname(file)) : path.basename(file, '.md');
    demand(slug === topic.id, `Topic ID and filename differ: ${file}`);
  }
  const directory = isBranch ? path.dirname(file) : file.slice(0, -3);
  const html = topic.parent ? path.join('editions', edition.id, directory, 'index.html') : 'index.html';
  const markdown = path.join('raw', 'editions', edition.id, file);
  topics.set(topic.id, { ...topic, file, filename, original, front, body, html, markdown, incoming: [] });
}

const root = topics.get('milvus');
demand(root && !root.parent && root.kind === 'branch', 'Missing Milvus root');
function lineage(topic) {
  const sequence = [topic];
  while (topic.parent) {
    const parent = topics.get(topic.parent);
    demand(parent?.kind === 'branch', `Missing parent branch: ${topic.parent}`);
    demand(!sequence.includes(parent), `Parent cycle at ${parent.id}`);
    demand(path.dirname(topic.file) === path.dirname(parent.file) ||
      (topic.kind === 'branch' && path.dirname(path.dirname(topic.file)) === path.dirname(parent.file)),
      `Topic directory differs from parent path: ${topic.file}`);
    sequence.unshift(parent);
    topic = parent;
  }
  demand(topic === root, `Orphan: ${sequence.at(-1).id}`);
  return sequence;
}

for (const topic of topics.values()) {
  topic.lineage = lineage(topic);
  topic.trail = topic.lineage.map(ancestor => ancestor.title);
  for (const id of topic.sources ?? []) demand(sources[id], `Unknown source: ${id}`);
  for (const relation of topic.relationships ?? []) {
    const { id, target, predicate, evidence } = relation;
    demand(!edges.has(id), `Duplicate relationship: ${id}`);
    demand(target !== topic.id && (topics.has(target) || sources[pending[target]?.source]), `Unknown relationship target: ${target}`);
    demand(Object.hasOwn(predicates, predicate), `Invalid predicate: ${predicate}`);
    demand(evidence.every(id => sources[id]), `Unknown relationship citation: ${id}`);
    demand(evidence.some(id => ['server', 'test'].includes(sources[id].type)), `Missing release evidence: ${id}`);
    const edge = {
      ...relation, edition: edition.id, from: topic.id,
      review: { ...topic.review, revision: edition.serverRevision },
    };
    edges.set(id, edge);
    topics.get(target)?.incoming.push(edge);
  }
}

const md = new MarkdownIt({ html: false });
md.renderer.rules.heading_open = (tokens, index, options, env, renderer) => {
  const slug = tokens[index + 1].content.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
  tokens[index].attrSet('id', slug);
  return renderer.renderToken(tokens, index, options);
};
md.renderer.rules.bullet_list_open = (tokens, index, options, env, renderer) => {
  tokens[index].attrSet('role', 'list');
  return renderer.renderToken(tokens, index, options);
};
const defaultLink = md.renderer.rules.link_open ?? ((tokens, index, options, env, renderer) =>
  renderer.renderToken(tokens, index, options));
const htmlByMarkdown = new Map([...topics.values()].map(topic => [topic.file, topic.html]));
md.renderer.rules.link_open = (tokens, index, options, env, renderer) => {
  const href = tokens[index].attrGet('href');
  tokens[index].attrJoin('class', 'link');
  if (!href.startsWith('https://')) {
    const [local, fragment] = href.split('#');
    const target = local ? htmlByMarkdown.get(path.normalize(path.join(path.dirname(env.file), local))) : env.html;
    demand(target, `Broken Markdown link in ${env.file}: ${href}`);
    tokens[index].attrSet('href', (local ? relative(env.html, target) : '') + (fragment ? `#${fragment}` : ''));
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

function relationMarkdown(topic, edge, direction) {
  const id = direction === 'forward' ? edge.target : edge.from;
  const other = topics.get(id);
  const title = other?.title ?? pending[id].title;
  const link = other ? relative(topic.file, other.file) : sources[pending[id].source].url;
  return `- **${predicates[edge.predicate][direction]} →** [${title}${other ? '' : ' · upstream'}](${link})\n\n` +
    `  ${edge.explanation} ${edge.condition}\n\n  ${edge.evidence.map(sourceLink).join(' · ')}`;
}

function renderLeaf(topic, tokens) {
  const render = part => md.renderer.render(part, md.options, topic);
  if (!Object.hasOwn(visualExamples, topic.id)) return { article: render(tokens) };

  const example = tokens.findIndex((token, i) =>
    token.type === 'heading_open' && tokens[i + 1].content === visualExamples[topic.id]);
  const end = tokens.findIndex((token, i) => i > example && token.type === 'heading_open' && token.tag === 'h2');
  demand(example > 0 && end > example, `Missing walkthrough section in ${topic.file}`);
  return {
    limits: render(tokens.slice(0, example)),
    visual: featureVisual(topic.id, render(tokens.slice(example + 3, end))),
    article: render(tokens.slice(end)),
  };
}

const branchOrder = ['data-types', 'collections-schema', 'operations', 'indexes-retrieval', 'data-lifecycle', 'deploy-operate', 'tools-integrations'];
const leaves = [...topics.values()].filter(topic => topic.kind === 'leaf');
const index = path.join('editions', edition.id, 'a-z', 'index.html');
for (const topic of topics.values()) {
  const introduction = `# ${topic.title}\n\n${edition.label}\n\n${topic.summary}`;
  let body = block(topic.body, 'intro', introduction);
  const children = [...topics.values()].filter(child => child.parent === topic.id);
  if (topic === root) children.sort((a, b) => branchOrder.indexOf(a.id) - branchOrder.indexOf(b.id));
  if (topic.kind === 'branch') {
    demand(children.length, `Empty branch: ${topic.id}`);
    const links = children.map(child => `- [${child.title}](${relative(topic.file, child.file)}) — ${child.summary}`);
    body = block(body, 'children', links.join('\n'));
  } else {
    const relationships = [
      ...topic.relationships.map(edge => relationMarkdown(topic, edges.get(edge.id), 'forward')),
      ...topic.incoming.map(edge => relationMarkdown(topic, edge, 'inverse')),
    ];
    body = block(body, 'connections', `## Connections\n\n${relationships.join('\n\n')}`);
    body = block(body, 'sources', `## Sources\n\nReviewed against Milvus ${edition.id} sources on ${topic.review.date}.\n\n` +
      topic.sources.map(id => `- ${sourceLink(id)}`).join('\n'));
  }
  const materialized = `---\n${topic.front}\n---\n\n${body}`;
  canonical.set(topic.filename, materialized);
  outputs.set(topic.markdown, materialized);
  const article = body.replace(/^<!-- qrh:intro:start -->[\s\S]*?<!-- qrh:intro:end -->\n*/, '')
    .replace(/^<!-- qrh:.* -->\n?/gm, '').trim();
  const tokens = md.parse(article, topic);
  const parsed = tokens.flatMap(token => [token, ...(token.children ?? [])]);
  for (const token of parsed) {
    demand(!['fence', 'code_block'].includes(token.type), `Executable snippet in ${topic.file}`);
    if (token.type === 'code_inline') {
      demand(/^[a-z_][a-z0-9_.-]*$/i.test(token.content), `Expected an identifier in ${topic.file}`);
    }
  }
  const leaf = topic.kind === 'leaf' ? renderLeaf(topic, tokens) : null;
  const pageBody = topic.kind === 'branch'
    ? treePage(topic, children, topic.lineage, {
      title: 'Can a timestamp determine when an individual row disappears from search?',
      links: [
        { topic: topics.get('timestamptz'), label: 'See the time-zone diagram' },
        { topic: topics.get('entity-ttl'), label: 'Trace row expiry' },
      ],
    })
    : leafPage(topic, topic.lineage, edition, leaf);
  outputs.set(topic.html, documentPage({
    page: topic.html, title: topic.parent ? topic.title : 'Quick Reference Handbook',
    summary: topic.summary, body: pageBody, edition, home: root.html, index, hasVisual: Boolean(leaf?.visual),
  }));
}

const entries = [...topics.values()].map(topic => ({
  id: topic.id, parent: topic.parent, kind: topic.kind, title: topic.title, definition: topic.summary,
  edition: topic.edition, aliases: topic.aliases ?? [], trail: topic.trail,
  html: topic.html, markdown: topic.markdown,
  ...(topic.review ? {
    applicability: topic.applicability,
    verification: { ...topic.review, revision: edition.serverRevision },
    sources: topic.sources.map(id => sources[id]),
    outgoing: topic.relationships.map(edge => edge.id),
    incoming: topic.incoming.map(edge => edge.id),
  } : {}),
}));
const relationships = [...edges.values()].map(edge => ({
  ...edge, labels: predicates[edge.predicate], evidence: edge.evidence.map(id => sources[id]),
  targetAvailability: topics.has(edge.target)
    ? { status: 'published' }
    : { status: 'pending', title: pending[edge.target].title, upstream: sources[pending[edge.target].source].url },
}));
outputs.set('catalog.json', JSON.stringify({ schemaVersion: 1, editions: [edition], topics: entries, relationships }, null, 2) + '\n');
outputs.set('assets/search-data.js', `window.qrhSearch = ${JSON.stringify(entries.filter(topic => topic.kind === 'leaf'))};\n`);
outputs.set(index, documentPage({
  page: index, title: 'A–Z', summary: 'Milvus 3.0.6 features by name.',
  body: indexPage(index, root, leaves.sort((a, b) => a.title.localeCompare(b.title, 'en'))),
  edition, home: root.html, index,
}));
for (const { file, id } of previousAddresses) {
  demand(typeof file === 'string' && file.endsWith('.md') && !file.startsWith('.') &&
    !path.isAbsolute(file) && path.normalize(file) === file, `Invalid previous file: ${file}`);
  const topic = topics.get(id);
  const directory = path.join('editions', edition.id);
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
console.log(`${check ? 'Checked' : 'Built'} ${leaves.length} released leaves, ${topics.size - leaves.length} branches, and ${edges.size} relationships.`);
