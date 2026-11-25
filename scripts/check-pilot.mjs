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
  ...dataTypeIds, 'collection-ttl', 'compaction', 'delete', 'entity-ttl', 'get', 'insert',
  'load-collection', 'primary-key', 'query', 'search', 'upsert',
].sort());
assert.deepEqual(topics.filter(topic => topic.edition === '3.0.6' && topic.parent === 'data-types')
  .map(topic => topic.id).sort(), [...dataTypeIds].sort());
assert.deepEqual(rows.filter(row => row.source === 'public-type' && row.status === 'reviewed')
  .map(row => row.feature).sort(), [...dataTypeIds].sort());
assert.ok(!rows.some(row => row.branch === 'Data types' && row.status === 'queued'));
assert.deepEqual(leafIds('preview'), ['compaction', 'write-auto-load']);
assert.deepEqual(find('3.0.6', 'timestamptz').trail, ['Milvus', 'Data types', 'TIMESTAMPTZ']);
const previewRevision = '07efc619dc9942bdd9263e5a3cfdad90405aa170';
assert.equal(editions.find(edition => edition.id === 'preview').serverRevision, previewRevision);

const releaseCompaction = find('3.0.6', 'compaction');
const previewCompaction = find('preview', 'compaction');
assert.equal(releaseCompaction.html, 'editions/3.0.6/data-lifecycle/compaction/index.html');
assert.equal(previewCompaction.html, 'preview/data-lifecycle/compaction/index.html');
const targetCompaction = relationships.find(edge => edge.id === 'preview-target-changes-compaction');
assert.equal(targetCompaction.edition, 'preview');
assert.equal(targetCompaction.targetEdition, '3.0.6');
assert.equal(targetCompaction.review.revision, previewRevision);
assert.match(targetCompaction.condition, /enableTargetBasedCompaction/);

for (const topic of topics) {
  const raw = await read('site/' + topic.markdown);
  assert.equal(raw, await read(topic.markdown.replace(/^raw\//, 'handbook/')));
  const html = await read('site/' + topic.html);
  assert.match(raw, new RegExp('^# ' + topic.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'm'));
  assert.ok(!/<pre[\s>]/.test(html), 'Code block in ' + topic.html);
  if (topic.kind === 'leaf') {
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
  const preview = 'handbook/preview/operations/write-auto-load.md';
  const tests = [
    ['duplicate', release + 'operations/timestamptz.md', () => read(timestamp), /Duplicate topic/],
    ['orphan', timestamp, original => original.replace('parent: data-types', 'parent: nonexistent'), /Missing parent branch/],
    ['cycle', release + 'data-types/README.md', original => original.replace('parent: "milvus"', 'parent: data-types'), /Parent cycle/],
    ['missing group member', release + 'data-types/README.md', original => original.replace('varchar, text, geometry', 'varchar, text'), /Groups must list each child exactly once/],
    ['predicate', ttl, original => original.replace('predicate: requires', 'predicate: unknown'), /Invalid predicate/],
    ['source', ttl, original => original.replace('ttl-mixed]', 'missing-source]'), /Unknown source/],
    ['citation', ttl, original => original.replace('evidence: [ttl-validation, ttl-properties]', 'evidence: [missing-source]'), /Unknown relationship citation/],
    ['evidence', ttl, original => original.replace('evidence: [ttl-validation, ttl-properties]', 'evidence: [ttl-guide]'), /Missing edition-pinned evidence/],
    ['edition label', preview, original => original.replace(/    editionLabel:.*\n/, ''), /editionLabel/],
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
