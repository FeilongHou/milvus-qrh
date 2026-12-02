# Milvus QRH pilot review

The December 2, 2026 handbook contains 37 released features, eight branches, and 78 sourced relationships. The inventory lists coverage by branch and the remaining editorial work. [Editorial inventory](inventory/README.md) · [Edition pins](inventory/editions.yaml)

## External collection

The 3.0.6 format tests and schema validators establish the five source formats and the snapshot field-mapping rules. The public snapshot guide dates StructArray and dynamic-field support to 3.0.7. The Zilliz Cloud guide covers Dedicated sources, access requirements and refresh behavior. [External collection](handbook/editions/3.0.6/collections-schema/external-collection.md)

## Import

The 3.0.6 import tests cover retrying a lost submission, checking a job before commit, and refreshing a load to read the imported rows. Zilliz Cloud’s console limits and SDK workflow are documented separately on the page. [Import](handbook/editions/3.0.6/operations/bulk-import.md)

## AUTOINDEX

The release sources establish how Milvus selects vector indexes and validates metrics. Zilliz Cloud’s product guides document managed index selection, search effort, recall estimation and eligibility for build-level tuning. [AUTOINDEX](handbook/editions/3.0.6/indexes-retrieval/autoindex.md)

## Expression Cache

Reviewed the QueryNode defaults, cache lookup, visibility checks and segment cleanup at the 3.0.6 commit. The supplied upstream SDK tests illustrate repeated reads with different vectors, changed parameters, writes and rewritten segments. The article distinguishes their correctness assertions from evidence of cache hits. [Expression Cache](handbook/editions/3.0.6/indexes-retrieval/expression-result-cache.md)

## BM25 and schema functions

The BM25 article covers input and output fields, lexical ranking, index settings, and backfill of existing data. The evidence comes from the 3.0.6 schema validator, index defaults, storage and compaction checks, and the raw-text search test. Chrome reached all 33 feature pages through both A–Z and the eight-branch navigation tree. Search found the article by both “BM25” and “schema functions.” [BM25 function](handbook/editions/3.0.6/indexes-retrieval/bm25-function.md)

## Earlier reviews

### Limitations and connections on every article

Each feature page opens with an engineering question, an answer that states the relevant condition, and a link to a feature affected by it. The full Limits and Connections sections are accessible directly below the answer. Raw Markdown includes the same answer and citations. The catalog records its text, reviewed relationship IDs, and evidence.

The review added five bidirectional connections. Insert links to Upsert for duplicate keys and to Snapshot for capture of recent writes. Get links to Query for selection by fields other than a key. Search links to Primary key for using a stored vector as input. StructArray links to Snapshot for target schemas that reject snapshot-sourced bulk import. The two pagination limits, the snapshot pin and compaction-protection durations, and the preview import URI rules are documented on their respective pages. [Search](site/editions/3.0.6/operations/search/index.html) · [Query](site/editions/3.0.6/operations/query/index.html) · [Snapshot](site/editions/3.0.6/data-lifecycle/snapshot/index.html)

- Across all 35 feature pages at 390 × 844, the keyboard path reached the feature linked from the opening answer, its source disclosure and both section shortcuts. The lowest end of an answer was 715 px from the top on the disk-based run. Both editions’ branch trees reached the same features as their A–Z pages.
- With JavaScript disabled, all 47 article, branch and index pages fit horizontally at 320 and 1440 px. Citations expanded on every article, and both historical HTML addresses reached their current destinations.
- All 154 registered source ranges resolved at the two server pins. A fresh build reproduced 152 canonical and generated files byte for byte. The validator rejected 22 invalid fixtures, including a missing opening connection, a link to an unrelated feature, and an answer with only an unpinned guide for evidence. [Repeatable browser checks](scripts/check-browser.js)

These checks measure visibility, navigation, and source traceability. Reader comprehension time would require a timed session with engineers.

## Search and evidence review

The released Search example compares a dense embedding, application-supplied sparse weights, and a plain-text BM25 query. The tagged BM25 test searches the sparse output field with the word “ranking”. The review inspected the tagged source and tests. [Released Search](site/editions/3.0.6/operations/search/index.html) · [Tagged BM25 test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_text_lob.py#L1033-L1056)

- Chrome opened the expected sections by keyboard for `ttl_field`, `TEXT_MATCH`, `RestoreExternalSnapshot`, and `compaction_protection_seconds` from disk and under a local HTTP path prefix. A broad search exposed all 31 matches, and its last result opened. Each edition kept its own results and A–Z list. [Repeatable browser check](scripts/check-browser.js)
- At 390 × 844, the timestamp article’s direct link to Entity-level TTL ended 473 px from the top. At 320 px with JavaScript disabled, the link worked and the Search comparison fit the viewport. Chrome used native file navigation and the shared-element transition on the served Operations branch.
- A fresh build matched all 152 generated and canonical files byte for byte. All 19 invalid fixtures were rejected, including an edition pin change without a new article review and a stale relationship revision. The migration retained the previously published review dates and revisions. The edited Search article records its November 30 source review.

## Snapshot review

`GATE: FAIL 22 (round 1 of 3)` on the released Snapshot page. The gate flagged the example table as text cards, the unequal heights and inset headings of the example and limits columns, and the handbook’s article flow against software landing-page requirements for a full-screen hero, action buttons, and motion. It also flagged the ordinary article list indents. Both pages use the existing handbook template. No waivers were applied.

Reviewed November 25, 2026. The handbook has 32 released leaves, three master preview leaves, and 52 sourced relationships. Snapshot covers capture, pinning, restore and storage limits. Its example follows a captured row through TTL filtering, a Mix rewrite, and restore. The preview covers StorageV2 and mixed-version bulk Import, bucket-relative metadata keys, schema validation, and the StructArray restore fix. The master Compaction backlink records when snapshot protection keeps a manual rewrite target active. [Released Snapshot](site/editions/3.0.6/data-lifecycle/snapshot/index.html)

- Confirmed both server revisions upstream and checked the new pinned source ranges against Git objects. Read the upstream tests as evidence.
- Chrome followed the released Snapshot and both TTL and Compaction backlinks with the keyboard, exercised both edition switches, and followed the preview Compaction connection. Checked both leaves at six widths from 320 to 1440 px and inspected the desktop and mobile screenshots.
- Chrome verified direct file navigation with reduced motion, edition-scoped search from disk, the raw Markdown URL and edition backlink, and A–Z with JavaScript disabled.
- The clean rebuild matched the site and canonical Markdown. The handbook tests passed and checked both Snapshot edition records, evidence in both relationship directions, and the raw mirrors. Copy lint reported zero failures and warnings on each Snapshot page.
- The released Snapshot performance check passed at 1440 and 390 px with zero failures, warnings, broken requests, or layout shift.

## Compaction review

Reviewed November 25, 2026. The handbook has 31 released leaves, two master preview leaves and 47 sourced relationships. The released Compaction page now covers mode selection, L0 delete propagation, force-merge size and job status, plus automatic and two-tier planning. The preview explains target-based manual rewrites, TIMESTAMPTZ clustering, the background task cap, Bloom-filter sizing, worker placement and the Storage V3 default. [Released Compaction](site/editions/3.0.6/data-lifecycle/compaction/index.html)

The preview edition now follows the pulled master snapshot `07efc619dc9942bdd9263e5a3cfdad90405aa170`. The existing auto-load page and its address were retained. Its write paths, test file, design excerpt and configuration setting were rechecked against the new pin. The two Compaction pages share a feature ID so the edition control opens the corresponding page. The preview also links back to the released TIMESTAMPTZ page. [Edition pins](inventory/editions.yaml) · [Source findings](inventory/README.md#source-findings)

- Verified both Git revisions against upstream and checked the pinned line ranges against Git objects. Read the upstream tests as source evidence.
- Chrome followed Entity-level TTL to released Compaction, switched editions both directions, and followed the TIMESTAMPTZ relationship and backlink. Both Compaction leaves and their preview branch fit six widths from 320 to 1440 px. File-based search kept editions separate, and preview A–Z worked with scripting disabled.
- The clean rebuild and handbook tests passed. The catalog check distinguishes the two Compaction records by edition and verifies that both directions of the new relationships retain their citations. Copy lint reported zero failures and warnings on both pages.

The released page passed the Design Taste performance check. The finish gate reported `GATE: FAIL 19 (round 1 of 3)` on the reference layout. Its findings concern the example table, the limits column, alignment, and landing-page requirements for a hero, calls to action and full-screen sections. Both pages use the existing handbook layout. No waivers were applied.

## Data types review

The Milvus 3.0.6 branch has 20 type sheets, 18 of them new. Visual groups keep related types together at one level. Each type has a direct browser URL, a canonical Markdown page, an offline search entry and a catalog record. The existing TIMESTAMPTZ and FLOAT_VECTOR addresses are preserved. The full handbook now has 31 released leaves, one master preview and 45 sourced relationships. [Data types](site/editions/3.0.6/data-types/index.html) · [Inventory](inventory/README.md)

- Reviewed the public type enum, tagged validators and tests, and public type guides. Verified 54 pinned links across 29 server and test files. Upstream tests were read as source evidence.
- Chrome followed seven type links by keyboard and restored the originating link on Back. It also checked both directions of the TEXT → SPARSE_FLOAT_VECTOR link, five file-based search terms, the 31-entry A–Z with scripts disabled, and five views at 1440, 1024, 820, 768, 390 and 320 px. The checked pages fit those viewports.
- A clean install from the staged checkout reproduced the generated output. The test suite matched all 20 released type leaves to the inventory and rejected 15 invalid inputs, including an incomplete group.
- Copy lint had zero failures and four warnings. The warnings concern sentence rhythm on the branch and binary vector page, and numeric comparison tables on the FLOAT and DOUBLE pages. The Data types performance check passed at 1440 and 390 px.

The Design Taste finish gate reported `GATE: FAIL 25 (round 1 of 3)`. It flagged the reference headings, the grouped rows and their alignment, and landing-page requirements for full-screen sections, promotional actions and separate visuals. The screened layout keeps all 20 type links in the same navigable tree. No waivers were applied.

## Section 7 acceptance

| Check | Observed result |
| --- | --- |
| Row expiry | In Chrome, Milvus → Data types → TIMESTAMPTZ → Entity-level TTL followed the inverse of the `requires` relationship. The `row-level TTL` alias also found the page. The article identifies `ttl_field`, explains the collection-level conflict, and links directly to Search, Query and Compaction. The interactive trace illustrated read filtering before physical cleanup and a retained row with a null deadline. |
| Search or Query | Milvus → Operations exposed Insert, Upsert, Delete, Get, Search and Query in that order. Chrome started the shared-element transition and focused the Operations heading. The descriptions identified vector ranking and filter matching. Back restored the link and scroll position from both leaves. Forward, refresh and opening Search in a new tab also worked. |
| Agent reading | Checked the canonical Markdown, published raw mirrors and catalog together. The timestamp requirement has a direction, condition, scope, inverse label and release-pinned evidence. The exclusivity edge is confined to one collection. The preview uses the explicit master SHA, and its three cross-edition links are labeled in both directions. Preview search and A–Z use their own scope. |
| Reproducible output | Installed the lockfile in a clean staged checkout, checked committed-format output, rebuilt, and checked again. `npm test` verified cross-format consistency, inventory dispositions and all 22 relationships. The validator rejected 14 intentionally invalid inputs, including broken links, missing sources, missing pinned evidence, unlabeled edition crossings and raw HTML or fenced code. |
| External evidence | Reopened the eleven public guides and preview PR separately from the build. Checked 49 published pinned source URLs across 27 files and 365 pinned inventory URLs against the local Git objects. Verified the release tag and preview merge revision. Upstream server tests were inspected as source evidence. |
| Browser and accessibility | Checked the tree, Operations, timestamp, TTL, search and long preview title at 1440, 1024, 820, 768, 390 and 320 px. No horizontal overflow. Verified the skip link, visible focus, keyboard search, 44 px mobile relationship target, reduced motion, static diagrams and A–Z with scripts disabled, file URLs, subpath hosting and the TTL print layout. A tagged A4 PDF included the scenario transcript, connections and sources. Chrome emitted a cancelled-transition diagnostic when opening raw Markdown from disk. The Markdown loaded successfully. |

## Design Taste Frontend

`GATE: FAIL 24 (round 2 of 3)`

Copy lint reported zero failures and warnings across 27 HTML pages. The home performance check passed at 1440 and 390 px. Browser captures at desktop and mobile widths were inspected for the tree, Operations, both interactive leaves, long preview title, scoped search and the representative Upsert leaf. The final layout preserves the V3 interactive diagrams and gives the added leaves scenario panels generated from their Markdown tables. Tablet testing led to a two-row masthead, and mobile checks led to larger connection and citation targets.

The explorer gate tested an application landing-page profile. Its open findings concern full-screen section heights, a neighboring heading and footer, dedicated CTA and animation sections, wrapper alignment and the composition of the branch rows. Upsert has a compact example panel next to the limits on desktop and a stacked layout on mobile. The representative check flagged the split alignment and mobile fold placement. It passed tap size, contrast, focus, keyboard labeling and the narrow viewport overflow check. The handbook uses natural document flow and each feature row is a single navigable link. No gate waivers were applied.

## Demo history

## Third demo

`GATE: FAIL 19 (round 2 of 3)`

The two feature pages put the walkthrough first, with a limits column on desktop and a stacked layout on smaller screens. Their blueprint panels use clocks, converging paths and an expiry rail to show the state changes from the reference deck’s staged diagrams.

The TIMESTAMPTZ example uses a fixed instant on 1 May 2025. The two input clocks converge on one UTC instant. Selecting UTC, Shanghai or New York changes the returned value. The TTL walkthrough starts at read filtering, where Session A is absent from Search and Query while its segment still contains it. The example runs compaction before Session B’s deadline and includes a row with a null deadline. The Markdown examples describe the same states.

Chrome verified all time-zone choices, all expiry stages, keyboard focus, Back, legacy navigation, disk search, reduced motion, print and the static fallbacks. The home and both leaves fit viewports from 320 to 1440 px. The raw Markdown mirrors and catalog relationships were validated, and a clean rebuild reproduced the generated files. Copy lint passed for the home and both leaves. The measured timestamp performance check passed.

The open gate findings concern the reference title and headings, the absence of a landing-page CTA and animation section, hero and section heights, and alignment rules for the diagram, limits column, navigation and footer. After the first run, the source links were aligned and given 44 px touch targets. No waivers were applied.

## Second demo

`GATE: OPEN 22 (rounds used up)`

The revised home uses a shorter title and keeps the feature tree in the first screen. Its branches draw on arrival and highlight the selected row on pointer or keyboard focus. The TTL article has an optional three-step trace. The steps read in order before playback, with JavaScript disabled, and in print. Reduced-motion playback highlights the whole path immediately.

TIMESTAMPTZ is a direct child of Data types in HTML, Markdown, search and the catalog. The previous HTML and raw addresses lead to the new destinations. Both articles put the relevant limits first. The timestamp notes cover offset-free writes and read formatting. The TTL notes cover field designation, null deadlines and the conflict with collection-level TTL.

Chrome verified the direct route, the shared transition and heading focus, Back restoration, keyboard playback and replay, horizontal and vertical traces, reduced motion, print, disk search, legacy navigation and A–Z with scripts disabled. The home and both leaves had no horizontal overflow at 1440, 1024, 820, 768, 390 and 320 px. The raw articles matched canonical Markdown byte for byte, and 15 pinned source ranges resolved in the release checkout. Build, copy lint and home performance checks passed.

The open landing-page findings cover screen heights and gaps, adjacent headings, CTA and animated-section expectations, and alignment rules for heading wrappers and rows. The handbook retains its short footer, compact tree and native links. No waivers were applied.

## First demo

Reviewed on November 20, 2026.

### Coverage and evidence

Milvus 3.0.6 has two reviewed QRH leaves in this demo. The five relationships are stored once each. Both ends of the TIMESTAMPTZ relationship have a local article. Query, Search, Collection-level TTL and Compaction open the named upstream guides until their QRH leaves are published. The [pilot inventory](inventory/coverage.yaml) retains the other eleven released topics and the master preview candidate.

The timestamp field supplies row deadlines when a managed collection designates it through `ttl_field`. The forward and inverse Markdown and HTML links cite the same release validation. The catalog gives the direction, field designation, scope and evidence together. [Release validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L342-L374)

The guide describes expiry as immediate. The pinned Search tests permit retries after the deadlines pass. The articles describe which rows are excluded and leave the exact wall-clock cutoff unquantified. The pinned compaction test verifies that fewer rows remain after compaction, and the rewrite code verifies where expired rows are dropped. The source review included reading these tests. [TTL guide](https://milvus.io/docs/set-collection-ttl.md) · [Released Search tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1200-L1301) · [Released rewrite](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datanode/compactor/mix_compactor.go#L337-L390)

### Checks

- Rebuilt from a clean copy of the staged tree with the lockfile and compared every generated file byte for byte. The validator rejected duplicate topic IDs, missing parents, cycles, unknown predicates, missing evidence, broken Markdown links, broken fragments, executable snippets and a mismatched edition.
- Looked up both search aliases in the catalog. Matched both Markdown relationship directions to HTML, compared the raw mirrors byte for byte and verified all 14 pinned source ranges in the released checkout.
- In Chrome, browsed Milvus → Data types → Time → TIMESTAMPTZ → Entity-level TTL under a path prefix and followed the inverse link. Verified the transition, new heading focus, Back link focus and scroll, Forward, refresh and opening a new tab.
- Tested search from disk, A–Z with JavaScript disabled, the skip link and reduced motion. Checked the home and TTL article for horizontal overflow at 1440, 1024, 820, 768, 390 and 320 px. Checked that the printed TTL article includes the connections and sources.
- Design Taste copy lint reported zero failures and warnings for the home page and both leaves. The home performance check reported zero failures and warnings. Reviewed browser captures of the home page, desktop TTL article and mobile timestamp article.

### Design

The demo uses the plan’s stone-blueprint palette, sharp geometry, Instrument Sans and DM Mono. The tree is the working interface. The blue connector follows the current branch, and the 220 ms shared-element transition moves the selected name into its new parent position when the browser supports it. The handbook uses natural document flow with a short footer and full-row branch links. The copy describes fields, conditions and read behavior in the voice of a Milvus engineer answering a teammate.

### Design Taste finish gate

`GATE: FAIL 22 (round 2 of 3)`

- Screen rhythm reported the hero size, section height, adjacent sections, multiple visible headings and section gaps. The breadcrumb, tree, question and footer share the same scrolling page.
- Two call-to-action findings asked for landing-page buttons in the introduction and closing section. The tree rows and timestamp link are the demo’s primary controls.
- The motion finding asked for a separate animated section. The branch transition runs when the reader chooses a node.
- Container and row findings cover the edition label’s inset, breadcrumb and footer wrappers, and the child rows in the right column. Each branch row forms a single link with its name, description and arrow.

The gate passed the contrast, tap-size, collision, viewport overflow and hidden-focus checks. No waivers were applied. The handbook’s compact tree and ordinary document flow account for the open landing-page findings. The final review of all pilot templates follows the demo review.
