---
id: expression-result-cache
parent: indexes-retrieval
kind: leaf
title: Expression Cache
summary: A QueryNode can reuse a bitmap that records which rows in a segment satisfy a filter.
edition: "3.0.6"
aliases: [expression result cache, expr cache, filter cache, predicate cache, filter bitmap cache]
applicability: Repeated scalar filters in Query and filtered Search on Milvus 3.0.6.
decision:
  question: If I repeat a filter with a new query vector, what gets reused?
  answer: With the cache enabled, Milvus can reuse the matching rows for an eligible filter on the same segment. [Search](../operations/search.md) still ranks visible rows against the new vector, so the nearest IDs and scores can change.
  evidence: [expr-cache-lookup, expr-cache-search-plan, expr-cache-visibility]
review: {status: reviewed against sources, date: "2026-12-01", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [expr-cache-config, expr-parse-config, expr-cache-lookup, expr-cache-snapshots, expr-cache-admission, expr-cache-search-plan, expr-cache-query-plan, expr-cache-null, expr-cache-visibility, expr-cache-ttl-key, expr-cache-whole-filter, expr-cache-release, expr-cache-design, compaction-mix, expr-cache-sdk-tests]
relationships:
  - id: expr-cache-search
    predicate: reuses_filters_for
    target: search
    explanation: A filtered vector search can reuse which rows pass a predicate. It ranks the visible candidates against the current query vector.
    condition: The same eligible filter is evaluated on the same segment and row snapshot.
    scope: Standard filtered vector search.
    evidence: [expr-cache-lookup, expr-cache-search-plan]
    review: {status: reviewed against sources, date: "2026-12-01", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: expr-cache-query
    predicate: reuses_filters_for
    target: query
    explanation: A query can reuse predicate evaluation before it selects fields or counts matching rows.
    condition: The expression and its bound values identify the same eligible filter on that segment.
    scope: Filtered retrieval.
    evidence: [expr-cache-lookup, expr-cache-query-plan, expr-cache-visibility]
    review: {status: reviewed against sources, date: "2026-12-01", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: expr-cache-insert
    predicate: cache_reuse_scoped_by
    target: insert
    explanation: An append can increase the active row count on a growing segment. The earlier bitmap covers only the previous rows.
    condition: Growing-segment expression caching is eligible in 3.0.6 memory mode.
    scope: Memory-mode expression entries on a growing segment.
    evidence: [expr-cache-lookup, expr-cache-snapshots]
    review: {status: reviewed against sources, date: "2026-12-01", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: expr-cache-compaction
    predicate: cache_reuse_scoped_by
    target: compaction
    explanation: A replacement segment starts with its own cache identity. Full release of the source segment erases its entries when the cache is enabled.
    condition: Compaction rewrites source segments into a new segment.
    scope: Segment-rewriting compaction.
    evidence: [expr-cache-lookup, expr-cache-release, compaction-mix]
    review: {status: reviewed against sources, date: "2026-12-01", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: expr-cache-delete
    predicate: visibility_checked_after_cache
    target: delete
    explanation: The read still checks deletions after evaluating the filter. A previously matching row disappears once its deletion is visible to the read.
    condition: The read timestamp includes the delete.
    scope: Filtered reads with a visible delete.
    evidence: [expr-cache-visibility]
    review: {status: reviewed against sources, date: "2026-12-01", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: expr-cache-entity-ttl
    predicate: cache_reuse_scoped_by
    target: entity-ttl
    explanation: A whole-filter lookup includes the physical time used to evaluate row expiry. A different expiry evaluation time gets a different key.
    condition: The collection designates an entity TTL field and the read uses the sealed-segment whole-filter path.
    scope: Whole-filter caching for entity-level TTL.
    evidence: [expr-cache-whole-filter, expr-cache-ttl-key, ttl-search]
    review: {status: reviewed against sources, date: "2026-12-01", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
---

<!-- qrh:intro:start -->
# Expression Cache

Released 3.0.6

A QueryNode can reuse a bitmap that records which rows in a segment satisfy a filter.

## If I repeat a filter with a new query vector, what gets reused?

With the cache enabled, Milvus can reuse the matching rows for an eligible filter on the same segment. [Search](../operations/search.md) still ranks visible rows against the new vector, so the nearest IDs and scores can change.

[Expression identity and segment eligibility](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/expression/ExprCacheHelper.h#L66-L118) · [Standard filtered vector search plan](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/query/PlanProto.cpp#L759-L801) · [Read-time visibility and deletes](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/operator/MvccNode.cpp#L101-L116)
<!-- qrh:intro:end -->

## Limits

- **Off by default.** Enable `queryNode.exprCache.enabled` for expression results. The separate `proxy.exprParseCache.enabled` setting reuses parsed expression trees and parsing errors. Enabling the parser cache alone still leaves each read to evaluate the filter. [QueryNode cache settings and defaults](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/configs/milvus.yaml#L750-L760) · [Expression parser cache settings](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/configs/milvus.yaml#L419-L422)
- **Which filters benefit?** Eligible paths include numeric ranges, term lists, JSON containment and indexed text or phrase matches. The reusable work can be one part of a larger filter. An iterative vector search retrieves candidates first and checks its filter as it visits them. [Released expression paths](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/docs/design-docs/design_docs/20260602-expression-result-cache.md#L282-L297) · [Text and phrase lookup](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/expression/UnaryExpr.cpp#L2298-L2314) · [Iterative search plan](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/query/PlanProto.cpp#L729-L762)
- **Disk or memory.** The default `queryNode.exprCache.mode` is `disk`. Disk mode caches sealed segments only, with a default budget of 10 GiB and a 256 MiB maximum file size per segment. Memory mode defaults to 256 MiB and can also cache eligible expressions on growing segments. When new rows arrive, the old row count cannot satisfy the new lookup. The separate whole-filter optimization for two-stage search requires a sealed segment in either mode. [QueryNode cache settings and defaults](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/configs/milvus.yaml#L750-L760) · [Expression identity and segment eligibility](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/expression/ExprCacheHelper.h#L66-L118) · [Sealed-segment whole-filter lookup](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/operator/FilterBitsNode.cpp#L139-L164)
- **Repeating a filter creates an opportunity for reuse.** The same segment, expression signature, bound values and active row count must match. By default, `queryNode.exprCache.minEvalDurationUs` screens out newly measured evaluations below 1,000 microseconds, and `queryNode.exprCache.admissionThreshold` applies a frequency threshold of 2. Fast filters can keep running directly. Identical answers or a faster second request alone cannot establish a cache hit. [Expression identity and segment eligibility](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/expression/ExprCacheHelper.h#L66-L118) · [QueryNode cache settings and defaults](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/configs/milvus.yaml#L750-L760) · [Memory and disk admission checks](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/expression/ExprCache.cpp#L324-L382)
- **Visibility still applies.** A nullable comparison must evaluate to true for a row to pass. A read can exclude a row that matched earlier because a delete is now visible or a retention deadline has passed. For collections with an entity TTL field, the whole-filter cache key includes the time used to evaluate expiry. [Filter truth and null handling](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/operator/FilterBitsNode.cpp#L58-L74) · [Read-time visibility and deletes](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/operator/MvccNode.cpp#L101-L116) · [Entity expiry time in the whole-filter key](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/operator/FilterBitsNode.cpp#L42-L54)

## Example

Two shoppers search the same catalog for products with a positive stock count. The first shopper supplies an image of a boot. The second supplies an image of a sandal.

| What changes on the next read? | What the engineer should expect |
| --- | --- |
| Only the image vector changes | An eligible stock filter can reuse its matching rows. Each image gets its own ranking. |
| The stock cutoff changes from zero to ten | The bound value is part of the filter signature. The new cutoff selects its own set of rows. |
| A new in-stock product is inserted | When the insert becomes visible, the old bitmap cannot cover the extra row on the growing segment. |
| A matching product is deleted | Once the delete is visible to that read, the product is excluded even if its stock value still matches. |

## What the client tests verify

The [upstream SDK tests](https://github.com/milvus-io/milvus/blob/602701fa8c16eedf76083ac0d7b5b3780606ccec/tests/python_client/milvus_client/test_milvus_client_expr_cache.py#L1-L23) check results against expected IDs, counts and rankings. One case alternates query vectors while keeping the filter fixed. Others check changed parameters, visible writes, and segment replacement. These are correctness checks. The suite does not measure cache hits or speedup. [Changing vectors](https://github.com/milvus-io/milvus/blob/602701fa8c16eedf76083ac0d7b5b3780606ccec/tests/python_client/milvus_client/test_milvus_client_expr_cache.py#L814-L827) · [Bound parameters](https://github.com/milvus-io/milvus/blob/602701fa8c16eedf76083ac0d7b5b3780606ccec/tests/python_client/milvus_client/test_milvus_client_expr_cache.py#L1184-L1206) · [Write visibility](https://github.com/milvus-io/milvus/blob/602701fa8c16eedf76083ac0d7b5b3780606ccec/tests/python_client/milvus_client/test_milvus_client_expr_cache.py#L1347-L1405) · [Replacing segments](https://github.com/milvus-io/milvus/blob/602701fa8c16eedf76083ac0d7b5b3780606ccec/tests/python_client/milvus_client/test_milvus_client_expr_cache.py#L1930-L1979)

The suite uses a zero duration threshold and a frequency threshold of one to exercise reuse opportunities. Its upstream revision also has a separate growing-segment switch for memory mode. In 3.0.6, memory mode itself makes growing segments eligible for expression-level caching. [Test revision settings](https://github.com/milvus-io/milvus/blob/602701fa8c16eedf76083ac0d7b5b3780606ccec/configs/milvus.yaml#L799-L810) · [3.0.6 settings](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/configs/milvus.yaml#L750-L760)

<!-- qrh:connections:start -->
## Connections

- **Can reuse filters for →** [Search](../operations/search.md)

  A filtered vector search can reuse which rows pass a predicate. It ranks the visible candidates against the current query vector. The same eligible filter is evaluated on the same segment and row snapshot.

  [Expression identity and segment eligibility](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/expression/ExprCacheHelper.h#L66-L118) · [Standard filtered vector search plan](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/query/PlanProto.cpp#L759-L801)

- **Can reuse filters for →** [Query](../operations/query.md)

  A query can reuse predicate evaluation before it selects fields or counts matching rows. The expression and its bound values identify the same eligible filter on that segment.

  [Expression identity and segment eligibility](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/expression/ExprCacheHelper.h#L66-L118) · [Filtered retrieval plan](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/query/PlanProto.cpp#L850-L866) · [Read-time visibility and deletes](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/operator/MvccNode.cpp#L101-L116)

- **Cache reuse affected by →** [Insert](../operations/insert.md)

  An append can increase the active row count on a growing segment. The earlier bitmap covers only the previous rows. Growing-segment expression caching is eligible in 3.0.6 memory mode.

  [Expression identity and segment eligibility](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/expression/ExprCacheHelper.h#L66-L118) · [Memory cache test with different row counts](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/expression/ExprCacheTest.cpp#L1581-L1614)

- **Cache reuse affected by →** [Compaction](../data-lifecycle/compaction.md)

  A replacement segment starts with its own cache identity. Full release of the source segment erases its entries when the cache is enabled. Compaction rewrites source segments into a new segment.

  [Expression identity and segment eligibility](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/expression/ExprCacheHelper.h#L66-L118) · [Cache cleanup on full segment release](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/querynodev2/segments/segment.go#L1293-L1309) · [Released MixCompaction replacement test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_compact.py#L240-L298)

- **Cached matches can be hidden by →** [Delete](../operations/delete.md)

  The read still checks deletions after evaluating the filter. A previously matching row disappears once its deletion is visible to the read. The read timestamp includes the delete.

  [Read-time visibility and deletes](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/operator/MvccNode.cpp#L101-L116)

- **Cache reuse affected by →** [Entity-level TTL](../data-lifecycle/retention/entity-ttl.md)

  A whole-filter lookup includes the physical time used to evaluate row expiry. A different expiry evaluation time gets a different key. The collection designates an entity TTL field and the read uses the sealed-segment whole-filter path.

  [Sealed-segment whole-filter lookup](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/operator/FilterBitsNode.cpp#L139-L164) · [Entity expiry time in the whole-filter key](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/operator/FilterBitsNode.cpp#L42-L54) · [Released Search tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1200-L1301)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-12-01.

- [QueryNode cache settings and defaults](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/configs/milvus.yaml#L750-L760)
- [Expression parser cache settings](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/configs/milvus.yaml#L419-L422)
- [Expression identity and segment eligibility](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/expression/ExprCacheHelper.h#L66-L118)
- [Memory cache test with different row counts](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/expression/ExprCacheTest.cpp#L1581-L1614)
- [Memory and disk admission checks](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/expression/ExprCache.cpp#L324-L382)
- [Standard filtered vector search plan](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/query/PlanProto.cpp#L759-L801)
- [Filtered retrieval plan](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/query/PlanProto.cpp#L850-L866)
- [Filter truth and null handling](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/operator/FilterBitsNode.cpp#L58-L74)
- [Read-time visibility and deletes](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/operator/MvccNode.cpp#L101-L116)
- [Entity expiry time in the whole-filter key](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/operator/FilterBitsNode.cpp#L42-L54)
- [Sealed-segment whole-filter lookup](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/operator/FilterBitsNode.cpp#L139-L164)
- [Cache cleanup on full segment release](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/querynodev2/segments/segment.go#L1293-L1309)
- [Cacheable expression paths and bitmap validity](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/docs/design-docs/design_docs/20260602-expression-result-cache.md#L268-L297)
- [Released MixCompaction replacement test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_compact.py#L240-L298)
- [Upstream SDK Expression Cache correctness tests (separate revision)](https://github.com/milvus-io/milvus/blob/602701fa8c16eedf76083ac0d7b5b3780606ccec/tests/python_client/milvus_client/test_milvus_client_expr_cache.py)
<!-- qrh:sources:end -->
