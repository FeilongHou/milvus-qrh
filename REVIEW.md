# Timestamp and TTL demo reviews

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
