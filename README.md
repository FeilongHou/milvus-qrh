# Milvus QRH — Quick Reference Handbook

A code-free reference for Milvus engineers and AI agents. The handbook covers 37 features reviewed against Milvus 3.0.6, including all 20 public field types, the BM25 function and AUTOINDEX.

Each article opens with a practical question, a short answer, and a link to a feature affected by that limit. Use **Limits** for the detailed rules, **Connections** for the full set of relationships in both directions, and **Answer sources** for the evidence behind the opening answer.

- [Open the handbook](https://feilonghou.github.io/milvus-qrh/) · [Released A–Z](https://feilonghou.github.io/milvus-qrh/editions/3.0.6/a-z/)
- [Read AUTOINDEX in Milvus and Zilliz Cloud](https://feilonghou.github.io/milvus-qrh/editions/3.0.6/indexes-retrieval/autoindex/)
- [Read Expression Cache](https://feilonghou.github.io/milvus-qrh/editions/3.0.6/indexes-retrieval/expression-result-cache/)
- [Read BM25 and schema functions](https://feilonghou.github.io/milvus-qrh/editions/3.0.6/indexes-retrieval/bm25-function/)
- [Browse Data types](https://feilonghou.github.io/milvus-qrh/editions/3.0.6/data-types/)
- [Read Compaction](https://feilonghou.github.io/milvus-qrh/editions/3.0.6/data-lifecycle/compaction/)
- [Read Snapshot](https://feilonghou.github.io/milvus-qrh/editions/3.0.6/data-lifecycle/snapshot/) · [Read External collection](https://feilonghou.github.io/milvus-qrh/editions/3.0.6/collections-schema/external-collection/)
- [Read TIMESTAMPTZ](https://feilonghou.github.io/milvus-qrh/editions/3.0.6/data-types/timestamptz/) · [Trace Entity-level TTL](https://feilonghou.github.io/milvus-qrh/editions/3.0.6/data-lifecycle/retention/entity-ttl/)
- [Browse Operations](https://feilonghou.github.io/milvus-qrh/editions/3.0.6/operations/) · [Read Import](https://feilonghou.github.io/milvus-qrh/editions/3.0.6/operations/bulk-import/)
- [Released Markdown tree](handbook/editions/3.0.6/README.md) · [Published catalog](https://feilonghou.github.io/milvus-qrh/catalog.json)
- [Coverage and source findings](inventory/README.md) · [Pilot acceptance review](REVIEW.md)

## Local viewing

Open `site/index.html` in a browser. Navigation, search, A–Z, the timestamp controls and the expiry walkthrough work directly from disk. To see the shared-element zoom in a supporting browser, serve the site from the repository root with `python3 -m http.server 8000 --bind 127.0.0.1 --directory site`, then [open the local site](http://127.0.0.1:8000/index.html).

Search accepts feature names, aliases, and identifiers from the current edition. For example, `ttl_field` opens the Entity-level TTL limits and `RestoreExternalSnapshot` opens Snapshot’s export and import section in the released edition.

## Authoring and checks

Use Node 22 or later. Run `npm ci` to install the locked dependencies, `npm run build` to regenerate Markdown and the site, `npm run check` to detect output drift, and `npm test` to exercise the pilot content and validation rules.

Commit the regenerated `site/` files with your source changes. When they reach `main`, the [Pages workflow](.github/workflows/pages.yml) publishes that directory to the live handbook.

To repeat the reading checks in Chrome, open the released home page with Playwright CLI and run `playwright-cli run-code --filename=scripts/check-browser.js` from the repository root. It checks search, the navigation tree, and every article’s first-screen answer, related link, evidence and section shortcuts. The same checks work with the local HTTP server and in a browser session configured for file URLs.

Edit the front matter and prose in `handbook/`. The build generates the introduction, branch links, citations and both directions of each reviewed relationship. Author a relationship once on its originating topic. Use the edition pin and source register to verify claims against the released implementation and tests. Paths in the machine catalog resolve relative to `site/catalog.json`. [Edition pins](inventory/editions.yaml) · [Source register](inventory/sources.yaml)

Each leaf and outgoing relationship records its own review status, date, and full server commit in `review`. When an edition pin changes, recheck the evidence before updating those records. The build flags a stale revision, a pending review, or missing edition-specific implementation or test evidence.

Author the opening question, inline Markdown answer, and source IDs in `decision`. Link the answer to a topic with a reviewed incoming or outgoing relationship. The build publishes the answer in HTML, raw Markdown, and the machine catalog with its relationship IDs and citations.
