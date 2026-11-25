# Milvus QRH — Quick Reference Handbook

A code-free reference for Milvus engineers and AI agents. The handbook covers 31 features reviewed against Milvus 3.0.6, including all 20 public field types, and two topics reviewed against the pinned master snapshot.

- [Open the released site](site/index.html) · [Released A–Z](site/editions/3.0.6/a-z/index.html)
- [Browse Data types](site/editions/3.0.6/data-types/index.html)
- [Read Compaction](site/editions/3.0.6/data-lifecycle/compaction/index.html) · [Compaction changes on master](site/preview/data-lifecycle/compaction/index.html)
- [Read TIMESTAMPTZ](site/editions/3.0.6/data-types/timestamptz/index.html) · [Trace Entity-level TTL](site/editions/3.0.6/data-lifecycle/retention/entity-ttl/index.html)
- [Browse Operations](site/editions/3.0.6/operations/index.html) · [Open the master preview](site/preview/index.html)
- [Released Markdown tree](handbook/editions/3.0.6/README.md) · [Preview Markdown tree](handbook/preview/README.md) · [Published catalog](site/catalog.json)
- [Coverage and source findings](inventory/README.md) · [Pilot acceptance review](REVIEW.md)

## Local viewing

Open `site/index.html` in a browser. Navigation, search, A–Z, the timestamp controls and the expiry walkthrough work directly from disk. To see the shared-element zoom in a supporting browser, serve the site from the repository root with `python3 -m http.server 8000 --bind 127.0.0.1 --directory site`, then [open the local site](http://127.0.0.1:8000/index.html).

## Authoring and checks

Use Node 22 or later. Run `npm ci` to install the locked dependencies, `npm run build` to regenerate Markdown and the site, `npm run check` to detect output drift, and `npm test` to exercise the pilot content and validation rules.

Edit the front matter and prose in `handbook/`. The build generates the introduction, branch links, citations and both directions of each reviewed relationship. Author a relationship once on its originating topic. Use the edition pins and source register to distinguish released source, released tests and preview evidence. Paths in the machine catalog resolve relative to `site/catalog.json`. [Edition pins](inventory/editions.yaml) · [Source register](inventory/sources.yaml)
