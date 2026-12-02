import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { parse as yaml } from 'yaml';

const read = file => readFile(file, 'utf8');
const catalog = JSON.parse(await read('site/catalog.json'));
const { rows } = yaml(await read('inventory/coverage.yaml'));
const { topics, relationships, editions } = catalog;
const find = (edition, id) => topics.find(topic => topic.edition === edition && topic.id === id);
const leafIds = edition => topics.filter(topic => topic.edition === edition && topic.kind === 'leaf').map(topic => topic.id).sort();
const dataTypeIds = [
  'array', 'bfloat16-vector', 'binary-vector', 'boolean', 'double', 'float', 'float-vector',
  'float16-vector', 'geometry', 'int16', 'int32', 'int64', 'int8', 'int8-vector', 'json',
  'sparse-vector', 'struct-array', 'text', 'timestamptz', 'varchar',
];
assert.deepEqual(leafIds('3.0.6'), [
  ...dataTypeIds, 'autoindex', 'bm25-function', 'bulk-import', 'collection-ttl', 'compaction', 'delete', 'entity-ttl', 'expression-result-cache', 'get', 'insert',
  'external-collection', 'load-collection', 'primary-key', 'query', 'search', 'snapshot', 'upsert',
].sort());
assert.deepEqual(topics.filter(topic => topic.edition === '3.0.6' && topic.parent === 'data-types')
  .map(topic => topic.id).sort(), [...dataTypeIds].sort());
assert.deepEqual(rows.filter(row => row.source === 'public-type' && row.status === 'reviewed')
  .map(row => row.feature).sort(), [...dataTypeIds].sort());
assert.ok(!rows.some(row => row.branch === 'Data types' && row.status === 'queued'));
assert.deepEqual(editions.map(edition => edition.id), ['3.0.6']);
assert.ok(topics.every(topic => topic.edition === '3.0.6'));
assert.deepEqual(find('3.0.6', 'timestamptz').trail, ['Milvus', 'Data types', 'TIMESTAMPTZ']);
const releaseRevision = '63100f8f5b4b675a12fe78fc9673b005ee318731';
assert.equal(editions[0].serverRevision, releaseRevision);
assert.equal(find('3.0.6', 'compaction').html, 'editions/3.0.6/data-lifecycle/compaction/index.html');
const bm25 = find('3.0.6', 'bm25-function');
assert.deepEqual(bm25.trail, ['Milvus', 'Indexes & retrieval', 'BM25 function']);
assert.deepEqual(relationships.filter(edge => edge.from === bm25.id).map(edge => edge.target).sort(),
  ['compaction', 'insert', 'search', 'sparse-vector', 'text', 'varchar']);

const exprCache = find('3.0.6', 'expression-result-cache');
assert.deepEqual(exprCache.trail, ['Milvus', 'Indexes & retrieval', 'Expression Cache']);
assert.deepEqual(relationships.filter(edge => edge.from === exprCache.id).map(edge => edge.target).sort(),
  ['compaction', 'delete', 'entity-ttl', 'insert', 'query', 'search']);

const releaseSnapshot = find('3.0.6', 'snapshot');
assert.equal(releaseSnapshot.html, 'editions/3.0.6/data-lifecycle/snapshot/index.html');
const snapshotEdges = edition => relationships.filter(edge => edge.from === 'snapshot' && edge.edition === edition);
assert.deepEqual(snapshotEdges('3.0.6').map(edge => [edge.target, edge.targetEdition]).sort(), [
  ['collection-ttl', '3.0.6'], ['compaction', '3.0.6'], ['entity-ttl', '3.0.6'],
]);

const indexScript = await read('site/assets/search-data.js');
const searchIndex = JSON.parse(indexScript.match(/^window\.qrhSearch = (.+);\n$/)[1]);
for (const entry of searchIndex) {
  const html = await read('site/' + entry.html);
  for (const section of entry.sections) assert.ok(html.includes(`id="${section.anchor}"`), entry.html + '#' + section.anchor);
}
for (const [edition, id, term, anchor] of [
  ['3.0.6', 'entity-ttl', 'ttl_field', 'limits'],
  ['3.0.6', 'text', 'TEXT_MATCH', 'limits'],
  ['3.0.6', 'snapshot', 'RestoreExternalSnapshot', 'export-external-view-and-import'],
  ['3.0.6', 'snapshot', 'compaction_protection_seconds', 'limits'],
  ['3.0.6', 'bm25-function', 'bm25_k1', 'limits'],
  ['3.0.6', 'external-collection', 'iceberg-table', 'supported-source-formats'],
  ['3.0.6', 'bulk-import', 'Idempotency-Key', 'self-managed-milvus-3-0-6'],
  ['3.0.6', 'autoindex', 'build_level', 'zilliz-cloud'],
  ['3.0.6', 'expression-result-cache', 'queryNode.exprCache.enabled', 'limits'],
]) {
  const entry = searchIndex.find(entry => entry.html === find(edition, id).html);
  assert.ok(entry.sections.some(section => section.anchor === anchor && section.terms.includes(term)), term);
}
assert.ok(!searchIndex.some(entry => entry.edition === '3.0.6' &&
  entry.sections.some(section => section.terms.includes('proxy.enableAutoLoad'))));

for (const topic of topics) {
  const raw = await read('site/' + topic.markdown);
  assert.equal(raw, await read(topic.markdown.replace(/^raw\//, 'handbook/')));
  const html = await read('site/' + topic.html);
  assert.match(raw, new RegExp('^# ' + topic.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'm'));
  assert.ok(!/<pre[\s>]/.test(html), 'Code block in ' + topic.html);
  if (topic.kind === 'leaf') {
    const front = yaml(raw.split('\n---\n')[0].slice(4));
    assert.equal(topic.decision.question, front.decision.question);
    assert.ok(raw.includes('## ' + topic.decision.question + '\n\n' + front.decision.answer));
    assert.ok(topic.decision.answer && topic.decision.relationships.length);
    assert.ok(topic.decision.relationships.every(id => [...topic.incoming, ...topic.outgoing].includes(id)));
    assert.deepEqual(topic.decision.evidence.map(source => source.id), front.decision.evidence);
    assert.ok(topic.decision.evidence.some(source => source.revision === topic.verification.revision));
    assert.ok(html.indexOf('class="decision"') > 0 && html.indexOf('class="decision"') < html.indexOf('class="feature-overview"'));
    assert.deepEqual(topic.verification, front.review);
    for (const edge of front.relationships) {
      assert.deepEqual(relationships.find(record => record.id === edge.id).review, edge.review);
    }
    assert.ok(rows.some(row => row.edition === topic.edition && row.feature === topic.id &&
      row.status === 'reviewed' && row.page === topic.markdown), 'Missing inventory disposition: ' + topic.id);
  }
}

for (const edge of relationships) {
  const origin = find(edge.edition, edge.from);
  const target = find(edge.targetEdition, edge.target);
  assert.ok(origin.outgoing.includes(edge.id));
  assert.ok(target.incoming.includes(edge.id));
  for (const [source, destination, label] of [[origin, target, edge.labels.forward], [target, origin, edge.labels.inverse]]) {
    const html = await read('site/' + source.html);
    const raw = await read('site/' + source.markdown);
    const otherEdition = editions.find(edition => edition.id === destination.edition);
    const title = destination.title + (source.edition === destination.edition ? '' : ' · ' + otherEdition.label);
    assert.ok(raw.includes(`**${label} →** [${title}](${path.posix.relative(path.posix.dirname(source.markdown), destination.markdown)})`));
    assert.ok(html.includes(`<strong>${label} →</strong> <a href="${path.posix.relative(path.posix.dirname(source.html), destination.html)}"`));
    assert.ok(raw.includes(edge.explanation + ' ' + edge.condition));
    for (const evidence of edge.evidence) {
      assert.ok(raw.includes(evidence.url) && html.includes(evidence.url), 'Missing citation: ' + edge.id);
    }
  }
  assert.ok(edge.evidence.some(evidence => evidence.revision === edge.review.revision));
}

const requirement = relationships.find(edge => edge.id === 'entity-ttl-requires-timestamptz');
assert.equal(requirement.predicate, 'requires');
assert.match(requirement.condition, /ttl_field/);
assert.equal(requirement.scope, 'One designated field per managed collection.');
const ttlEdges = relationships.filter(edge => edge.from === 'entity-ttl');
assert.deepEqual(ttlEdges.map(edge => edge.target).sort(), ['collection-ttl', 'compaction', 'query', 'search', 'timestamptz']);
assert.equal(ttlEdges.find(edge => edge.predicate === 'exclusive_with').scope, 'The same collection.');
assert.equal(new Set(rows.map(row => row.source + ':' + row.identity)).size, rows.length);
assert.equal(new Set(rows.filter(row => row.source === 'menu').map(row => row.identity.split('::')[0])).size, 534);
assert.ok(rows.every(row => row.feature && row.branch && row.evidence.startsWith('https://') &&
  (row.status === 'reviewed' || row.reason)));
console.log('Checked edition coverage, raw mirrors, all relationship directions and citations, and inventory dispositions.');

const fixture = await mkdtemp(path.join(tmpdir(), 'qrh-validator-'));
try {
  for (const directory of ['handbook', 'inventory', 'schema', 'scripts', 'src', 'site']) {
    await cp(directory, path.join(fixture, directory), {
      recursive: true, filter: source => !source.split(path.sep).includes('.taste-skill'),
    });
  }
  await symlink(path.resolve('node_modules'), path.join(fixture, 'node_modules'), 'dir');
  const release = 'handbook/editions/3.0.6/';
  const timestamp = release + 'data-types/timestamptz.md';
  const ttl = release + 'data-lifecycle/retention/entity-ttl.md';
  const tests = [
    ['duplicate', release + 'operations/timestamptz.md', () => read(timestamp), /Duplicate topic/],
    ['orphan', timestamp, original => original.replace('parent: data-types', 'parent: nonexistent'), /Missing parent branch/],
    ['cycle', release + 'data-types/README.md', original => original.replace('parent: "milvus"', 'parent: data-types'), /Parent cycle/],
    ['missing group member', release + 'data-types/README.md', original => original.replace('varchar, text, geometry', 'varchar, text'), /Groups must list each child exactly once/],
    ['predicate', ttl, original => original.replace('predicate: requires', 'predicate: unknown'), /Invalid predicate/],
    ['source', ttl, original => original.replace('ttl-mixed]', 'missing-source]'), /Unknown source/],
    ['citation', ttl, original => original.replace('evidence: [ttl-validation, ttl-properties]', 'evidence: [missing-source]'), /Unknown relationship citation/],
    ['evidence', ttl, original => original.replace('evidence: [ttl-validation, ttl-properties]', 'evidence: [ttl-guide]'), /Missing edition-pinned evidence/],
    ['leaf evidence', timestamp, original => original.replace(/^sources: .+$/m, 'sources: [timestamp-guide]'), /Missing edition-pinned evidence/],
    ['edition pin advance', 'inventory/editions.yaml', original => original.replaceAll(releaseRevision, '1'.repeat(40)), /Stale review revision/],
    ['stale relationship review', ttl, original => original.replace(/(    review: .+revision: ")[0-9a-f]{40}/, '$1' + 'a'.repeat(40)), /Stale review revision: entity-ttl-requires-timestamptz/],
    ['pending leaf', timestamp, original => original.replace('reviewed against sources', 'pending'), /Review pending/],
    ['answer without relationship', timestamp, original => original.replace(/(  answer: )[\s\S]+?(\n  evidence:)/, '$1An unlinked answer.$2'), /Missing opening answer connection/],
    ['unrelated answer link', timestamp, original => original.replace('](../data-lifecycle/retention/entity-ttl.md)', '](float.md)'), /Opening answer must link to a reviewed relationship/],
    ['unverified answer', timestamp, original => original.replace(/(  evidence:)\n(?:    - [^\n]+\n)+/, '$1 [timestamp-guide]\n'), /Missing edition-pinned evidence: opening answer/],
    ['target edition requires a label', ttl, original => original.replace('    predicate: requires', '    targetEdition: missing\n    predicate: requires'), /editionLabel/],
    ['Markdown link', timestamp, original => original + '\n[Missing](missing.md)\n', /Broken Markdown link/],
    ['fragment', timestamp, original => original + '\n[Missing](#missing)\n', /Broken fragment/],
    ['code fence', timestamp, original => original + '\n```py\nrun()\n```\n', /Executable snippet/],
    ['raw HTML', timestamp, original => original + '\n<script>run()</script>\n', /Executable snippet or raw HTML/],
    ['raw output', 'site/raw/editions/3.0.6/data-types/timestamptz.md', original => original + '\n[Missing](missing.md)\n', /Generated output drift/],
    ['stale output', 'site/stale.html', () => 'Stale output', /Unexpected generated file/],
  ];
  for (const [name, filename, modify, expected] of tests) {
    const file = path.join(fixture, filename);
    const original = await read(file).catch(error => error.code === 'ENOENT' ? null : Promise.reject(error));
    const updated = await modify(original);
    assert.notEqual(updated, original, 'Fixture did not exercise ' + name);
    await writeFile(file, updated);
    const result = spawnSync(process.execPath, ['scripts/build.mjs', '--check'], { cwd: fixture, encoding: 'utf8' });
    assert.equal(result.status, 1, 'Validator accepted ' + name);
    assert.match(result.stderr, expected, 'Wrong failure for ' + name);
    if (original === null) await rm(file);
    else await writeFile(file, original);
  }
  console.log(`Validator rejected all ${tests.length} intentionally invalid inputs.`);
} finally {
  await rm(fixture, { recursive: true, force: true });
}
