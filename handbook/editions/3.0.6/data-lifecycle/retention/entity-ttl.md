---
id: entity-ttl
parent: retention
kind: leaf
title: Entity-level TTL
summary: Expires rows at individually stored deadlines.
edition: "3.0.6"
aliases: [row-level TTL, row TTL, per-row expiration, entity expiration, time to live]
applicability: A managed collection with a TIMESTAMPTZ field designated by its ttl_field property.
decision:
  question: Can some rows keep their data indefinitely?
  answer: Under this policy, a row with a null deadline has no expiry time. Set `ttl_field` to one nullable
    [TIMESTAMPTZ](../../data-types/timestamptz.md) field. After a non-null deadline passes, reads filter
    that row and a later [compaction](../compaction.md) can reclaim its data.
  evidence:
    - ttl-validation
    - ttl-mixed
    - ttl-query
    - ttl-compaction-rewrite
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [ttl-query, ttl-compaction-rewrite, ttl-guide, ttl-properties, ttl-validation, ttl-null, ttl-mixed]
relationships:
  - id: entity-ttl-requires-timestamptz
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: requires
    target: timestamptz
    explanation: Its value is the row’s absolute deadline.
    condition: Applies when the managed collection’s `ttl_field` names this field.
    scope: One designated field per managed collection.
    evidence: [ttl-validation, ttl-properties]
  - id: entity-ttl-affects-search
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: affects_results_of
    target: search
    explanation: Vector Search excludes expired rows with or without a user-supplied filter.
    condition: The row has a deadline and the read evaluates it after expiry.
    scope: Vector Search in the collection with entity-level TTL.
    evidence: [ttl-search]
  - id: entity-ttl-affects-query
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: affects_results_of
    target: query
    explanation: Query skips expired rows even when they match its filter.
    condition: The row has a deadline and the read evaluates it after expiry.
    scope: Query in the collection with entity-level TTL.
    evidence: [ttl-query]
  - id: entity-ttl-exclusive-collection-ttl
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: exclusive_with
    target: collection-ttl
    explanation: Collection-level TTL applies a common duration from each row’s insertion time.
    condition: Milvus rejects `ttl_field` and `collection.ttl.seconds` together on the same collection.
    scope: The same collection.
    evidence: [ttl-exclusive-create, ttl-exclusive-alter, ttl-duration]
  - id: entity-ttl-reclaimed-by-compaction
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: reclaimed_by
    target: compaction
    explanation: Compaction omits expired rows from the rewritten segments.
    condition: The rewrite must process the affected segments.
    scope: Affected segments of the collection.
    evidence: [ttl-compaction-rewrite, ttl-compaction]
---

<!-- qrh:intro:start -->
# Entity-level TTL

Released 3.0.6

Expires rows at individually stored deadlines.

## Can some rows keep their data indefinitely?

Under this policy, a row with a null deadline has no expiry time. Set `ttl_field` to one nullable [TIMESTAMPTZ](../../data-types/timestamptz.md) field. After a non-null deadline passes, reads filter that row and a later [compaction](../compaction.md) can reclaim its data.

[Released field validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L342-L358) · [Released mixed-deadline test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L732-L780) · [Released Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1156-L1197) · [Released segment rewrite](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datanode/compactor/mix_compactor.go#L337-L390)
<!-- qrh:intro:end -->

## Limits

- **One expiry field.** Set the managed collection’s `ttl_field` property to one `TIMESTAMPTZ` field. [Released field validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L342-L358)
- **Null deadlines.** A null in a nullable expiry field exempts that row from expiration under this policy. [Released null-expiry test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L677-L729)
- **One retention policy.** `ttl_field` and `collection.ttl.seconds` cannot coexist on the same collection. [Released creation check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L360-L374)

## Expiry path

1. **Deadline.** Session A expires at noon UTC. Session B expires at 23:00 UTC. Session C has a null deadline.
2. **Read visibility.** Query and Search exclude expired rows. The released Search tests allow time for filtering to take effect.
3. **Compaction.** A later segment rewrite drops Session A. In this walkthrough, the rewrite runs before Session B’s deadline. Session C remains eligible for reads throughout.

<!-- qrh:connections:start -->
## Connections

- **Requires →** [TIMESTAMPTZ](../../data-types/timestamptz.md)

  Its value is the row’s absolute deadline. Applies when the managed collection’s `ttl_field` names this field.

  [Released field validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L342-L358) · [Released property names](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/common/common.go#L379-L390)

- **Changes results of →** [Search](../../operations/search.md)

  Vector Search excludes expired rows with or without a user-supplied filter. The row has a deadline and the read evaluates it after expiry.

  [Released Search tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1200-L1301)

- **Changes results of →** [Query](../../operations/query.md)

  Query skips expired rows even when they match its filter. The row has a deadline and the read evaluates it after expiry.

  [Released Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1156-L1197)

- **Mutually exclusive with →** [Collection-level TTL](collection-ttl.md)

  Collection-level TTL applies a common duration from each row’s insertion time. Milvus rejects `ttl_field` and `collection.ttl.seconds` together on the same collection.

  [Released creation check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L360-L374) · [Released alteration test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1765-L1790) · [Released duration check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datanode/compactor/compactor_common.go#L568-L581)

- **Reclaimed by →** [Compaction](../compaction.md)

  Compaction omits expired rows from the rewritten segments. The rewrite must process the affected segments.

  [Released segment rewrite](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datanode/compactor/mix_compactor.go#L337-L390) · [Released compaction test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1341-L1386)

- **Limits restored visibility in →** [Snapshot](../snapshot.md)

  Restore copies the stored expiry field and its collection designation. Search and Query can still skip captured rows whose deadlines have passed. The restored collection has a `ttl_field` and the row has a non-null deadline.

  [Released restore schema and properties](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/snapshot/manager.go#L1084-L1125) · [Manage snapshots](https://milvus.io/docs/manage-snapshots.md) · [Released Search tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1200-L1301) · [Released Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1156-L1197)

- **Affects cache reuse in →** [Expression Cache](../../indexes-retrieval/expression-result-cache.md)

  A whole-filter lookup includes the physical time used to evaluate row expiry. A different expiry evaluation time gets a different key. The collection designates an entity TTL field and the read uses the sealed-segment whole-filter path.

  [Sealed-segment whole-filter lookup](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/operator/FilterBitsNode.cpp#L139-L164) · [Entity expiry time in the whole-filter key](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/operator/FilterBitsNode.cpp#L42-L54) · [Released Search tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1200-L1301)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Released Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1156-L1197)
- [Released segment rewrite](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datanode/compactor/mix_compactor.go#L337-L390)
- [TTL guide](https://milvus.io/docs/set-collection-ttl.md)
- [Released property names](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/common/common.go#L379-L390)
- [Released field validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L342-L358)
- [Released null-expiry test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L677-L729)
- [Released mixed-deadline test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L732-L780)
<!-- qrh:sources:end -->
