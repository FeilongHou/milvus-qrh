---
id: entity-ttl
parent: retention
kind: leaf
title: Entity-level TTL
summary: Expires rows at individually stored deadlines.
edition: "3.0.6"
aliases: [row-level TTL, row TTL, per-row expiration, entity expiration, time to live]
applicability: A managed collection with a TIMESTAMPTZ field designated by its ttl_field property.
review: {status: reviewed against sources, date: "2026-11-20"}
sources: [ttl-guide, ttl-properties, ttl-validation, ttl-null, ttl-mixed]
relationships:
  - id: entity-ttl-requires-timestamptz
    predicate: requires
    target: timestamptz
    explanation: Its value is the row’s absolute deadline.
    condition: Applies when the managed collection’s `ttl_field` names this field.
    scope: One designated field per managed collection.
    evidence: [ttl-validation, ttl-properties]
  - id: entity-ttl-affects-search
    predicate: affects_results_of
    target: search
    explanation: Vector Search excludes expired rows with or without a user-supplied filter.
    condition: The row has a deadline and the read evaluates it after expiry.
    scope: Vector Search in the collection with entity-level TTL.
    evidence: [ttl-search]
  - id: entity-ttl-affects-query
    predicate: affects_results_of
    target: query
    explanation: Query skips expired rows even when they match its filter.
    condition: The row has a deadline and the read evaluates it after expiry.
    scope: Query in the collection with entity-level TTL.
    evidence: [ttl-query]
  - id: entity-ttl-exclusive-collection-ttl
    predicate: exclusive_with
    target: collection-ttl
    explanation: Collection-level TTL applies a common duration from each row’s insertion time.
    condition: Milvus rejects `ttl_field` and `collection.ttl.seconds` together on the same collection.
    scope: The same collection.
    evidence: [ttl-exclusive-create, ttl-exclusive-alter, ttl-duration]
  - id: entity-ttl-reclaimed-by-compaction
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

- **Changes results of →** [Search · upstream](https://milvus.io/docs/single-vector-search.md)

  Vector Search excludes expired rows with or without a user-supplied filter. The row has a deadline and the read evaluates it after expiry.

  [Released Search tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1200-L1301)

- **Changes results of →** [Query · upstream](https://milvus.io/docs/get-and-scalar-query.md)

  Query skips expired rows even when they match its filter. The row has a deadline and the read evaluates it after expiry.

  [Released Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1156-L1197)

- **Mutually exclusive with →** [Collection-level TTL · upstream](https://milvus.io/docs/set-collection-ttl.md)

  Collection-level TTL applies a common duration from each row’s insertion time. Milvus rejects `ttl_field` and `collection.ttl.seconds` together on the same collection.

  [Released creation check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L360-L374) · [Released alteration test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1765-L1790) · [Released duration check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datanode/compactor/compactor_common.go#L568-L581)

- **Reclaimed by →** [Compaction · upstream](https://milvus.io/api-reference/pymilvus/v3.0.x/MilvusClient/Management/compact.md)

  Compaction omits expired rows from the rewritten segments. The rewrite must process the affected segments.

  [Released segment rewrite](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datanode/compactor/mix_compactor.go#L337-L390) · [Released compaction test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1341-L1386)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-20.

- [TTL guide](https://milvus.io/docs/set-collection-ttl.md)
- [Released property names](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/common/common.go#L379-L390)
- [Released field validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L342-L358)
- [Released null-expiry test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L677-L729)
- [Released mixed-deadline test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L732-L780)
<!-- qrh:sources:end -->
