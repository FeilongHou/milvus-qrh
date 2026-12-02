// Run with playwright-cli run-code from the released handbook home page.
async page => {
  const home = page.url();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const input = page.getByRole('searchbox');
  const hits = page.locator('.search-results a');

  function check(condition, message) {
    if (!condition) throw new Error(message);
  }

  for (const [query, destination] of [
    ['external table', 'editions/3.0.6/collections-schema/external-collection/index.html'],
    ['iceberg-table', 'editions/3.0.6/collections-schema/external-collection/index.html#supported-source-formats'],
    ['bulk import', 'editions/3.0.6/operations/bulk-import/index.html'],
    ['get_import_progress', 'editions/3.0.6/operations/bulk-import/index.html#self-managed-milvus-3-0-6'],
    ['auto index', 'editions/3.0.6/indexes-retrieval/autoindex/index.html'],
    ['build_level', 'editions/3.0.6/indexes-retrieval/autoindex/index.html#zilliz-cloud'],
    ['expression result cache', 'editions/3.0.6/indexes-retrieval/expression-result-cache/index.html'],
    ['queryNode.exprCache.enabled', 'editions/3.0.6/indexes-retrieval/expression-result-cache/index.html#limits'],
    ['BM25', 'editions/3.0.6/indexes-retrieval/bm25-function/index.html'],
    ['schema functions', 'editions/3.0.6/indexes-retrieval/bm25-function/index.html'],
    ['ttl_field', 'editions/3.0.6/data-lifecycle/retention/entity-ttl/index.html#limits'],
    ['TEXT_MATCH', 'editions/3.0.6/data-types/text/index.html#limits'],
    ['RestoreExternalSnapshot', 'editions/3.0.6/data-lifecycle/snapshot/index.html#export-external-view-and-import'],
    ['compaction_protection_seconds', 'editions/3.0.6/data-lifecycle/snapshot/index.html#limits'],
    ['row-level TTL', 'editions/3.0.6/data-lifecycle/retention/entity-ttl/index.html'],
    ['timestamp', 'editions/3.0.6/data-types/timestamptz/index.html'],
  ]) {
    await page.goto(home);
    await input.fill(query);
    const expected = new URL(destination, home);
    check(await hits.first().evaluate(link => link.href) === expected.href, 'First result for ' + query);
    await input.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.waitForURL(expected.href);
    if (expected.hash) {
      check(await page.locator(expected.hash).evaluate(el => {
        const box = el.getBoundingClientRect();
        return box.bottom > 0 && box.top < innerHeight;
      }), 'Section outside viewport for ' + query);
    }
  }

  await page.goto(home);
  await input.fill('a');
  const count = await hits.count();
  check(count > 12 && await page.locator('#search-status').innerText() === count + ' features', 'Result list truncated');
  await hits.last().click();
  await page.goto(home);
  await input.fill('proxy.enableAutoLoad');
  check(await hits.count() === 0, 'Preview identifier in released search');
  check(await page.getByRole('link', { name: /preview/i }).count() === 0, 'Preview navigation remains');

  // Compare the A–Z index with the navigation tree before exercising each opening answer.
  await page.getByRole('link', { name: 'A–Z', exact: true }).click();
  const articles = new Set(await page.locator('.index-list .feature-row').evaluateAll(links => links.map(link => link.href)));
  const branches = new Set();
  const treeLeaves = new Set();
  const queue = [home];
  while (queue.length) {
    const url = queue.pop();
    if (branches.has(url)) continue;
    branches.add(url);
    await page.goto(url);
    const children = await page.locator('.tree-children .feature-row').evaluateAll(links => links.map(link => link.href));
    check(children.length > 0, 'Empty branch ' + url);
    for (const child of children) {
      if (articles.has(child)) treeLeaves.add(child);
      else queue.push(child);
    }
  }
  check(treeLeaves.size === articles.size, 'A–Z and tree disagree');

  await page.setViewportSize({width: 390, height: 844});
  let lowestAnswer = 0;
  for (const url of articles) {
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const answer = page.locator('.decision > p');
    const bottom = await answer.evaluate(p => Math.ceil(p.getBoundingClientRect().bottom));
    check(bottom > 0 && bottom <= 844, 'Opening answer below the first screen at ' + url + ' (' + bottom + ' px)');
    lowestAnswer = Math.max(lowestAnswer, bottom);
    const related = answer.getByRole('link').first();
    const target = await related.evaluate(link => link.href);
    check(articles.has(target), 'Opening answer link leaves handbook: ' + target);
    await related.press('Enter');
    await page.waitForURL(target);
    // A history-cache restoration may skip the load event.
    await page.goBack({waitUntil: 'commit'});
    await page.waitForURL(url, {waitUntil: 'commit'});
    const disclosure = page.locator('.decision summary');
    await disclosure.press('Enter');
    check(await page.locator('.decision details[open] a').first().isVisible(), 'Missing answer evidence at ' + url);
    await disclosure.press('Enter');
    for (const section of ['limits', 'connections']) {
      await page.locator('.decision-links a[href="#' + section + '"]').click();
      await page.waitForFunction(expected => location.href === expected, url + '#' + section);
      check(await page.locator('#' + section).evaluate(el => {
        const box = el.getBoundingClientRect();
        return box.top < innerHeight && box.bottom > 0;
      }), 'Section jump failed at ' + url);
    }
  }
  check(errors.length === 0, errors.join('\n'));
  const bookmark = await page.context().newPage();
  await bookmark.goto(new URL('editions/3.0.6/deploy-operate/expression-result-cache/#limits', home).href, {waitUntil: 'commit'});
  await bookmark.waitForURL(new URL('editions/3.0.6/indexes-retrieval/expression-result-cache/index.html#limits', home).href);
  await bookmark.close();
  return { articles: articles.size, branches: branches.size, indexes: 1, lowestAnswerPx: lowestAnswer };
}
