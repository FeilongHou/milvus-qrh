# Milvus QRH — Quick Reference Handbook

The review demo covers TIMESTAMPTZ and Entity-level TTL in Milvus 3.0.6. Open Data types → TIMESTAMPTZ and change the read time zone to compare the displayed value with the stored instant. On the TTL page, use the three stages to compare Search and Query visibility with segment storage.

- [Open the site](site/index.html)
- [Browse the released Markdown tree](handbook/editions/3.0.6/README.md)
- [Read TIMESTAMPTZ](handbook/editions/3.0.6/data-types/timestamptz.md)
- [Read Entity-level TTL](handbook/editions/3.0.6/data-lifecycle/retention/entity-ttl.md)
- [Read the machine catalog](site/catalog.json)
- [Review the remaining pilot inventory](inventory/coverage.yaml)
- [Read the demo verification notes](REVIEW.md)

## Local viewing

Open `site/index.html` in a browser. Page navigation, search, fonts and A–Z work from disk. To see the shared-element transition in a supporting browser, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory site` from the repository root and open [the local site](http://127.0.0.1:8000/index.html).

## Authoring and checks

Use Node 22 or later. Run `npm ci` to install the locked dependencies, `npm run build` to regenerate Markdown and the site, and `npm run check` to detect drift. Edit the front matter and prose in `handbook/`. The build creates the introduction, branch lists, source lists and both directions of each reviewed relationship. Edit the relationship once on its originating topic.

Keep released source links pinned through [the edition register](inventory/editions.yaml) and [the source register](inventory/sources.yaml). The review date records a source inspection. The upstream server tests were read for this demo. Four connection targets currently open upstream guides. Their QRH articles and the master preview are listed in the pilot inventory for the next stage.
