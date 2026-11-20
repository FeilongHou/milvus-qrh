---
id: "collection-ttl"
parent: "retention"
kind: "leaf"
title: "Collection-level TTL"
summary: "Applies a shared retention interval to the rows in one collection."
edition: "3.0.6"
aliases: ["collection ttl", "retention duration", "ttl seconds", "collection-wide TTL"]
applicability: "Managed collections using a positive collection.ttl.seconds value."
review: {"status": "reviewed against sources", "date": "2026-11-20"}
sources: ["ttl-guide", "collection-ttl-limits", "collection-ttl-reads", "compaction-age", "ttl-exclusive-create"]
relationships:
  - id: "collection-ttl-affects-search"
    predicate: "affects_results_of"
    target: "search"
    explanation: "Search excludes eligible rows once their retention interval has elapsed."
    condition: "Age is evaluated against the read’s time."
    scope: "A collection with positive collection-level TTL."
    evidence: ["collection-ttl-reads"]
  - id: "collection-ttl-affects-query"
    predicate: "affects_results_of"
    target: "query"
    explanation: "Query excludes expired rows even when they match its filter."
    condition: "The row’s retention interval has elapsed for that read."
    scope: "A collection with positive collection-level TTL."
    evidence: ["collection-ttl-reads"]
  - id: "collection-ttl-reclaimed-by-compaction"
    predicate: "reclaimed_by"
    target: "compaction"
    explanation: "A later rewrite can omit rows past the shared retention interval."
    condition: "The compaction must process the affected segments."
    scope: "Storage after collection-level TTL expiry."
    evidence: ["compaction-age", "ttl-compaction-rewrite"]
---

<!-- qrh:intro:start -->
# Collection-level TTL

Released 3.0.6

Applies a shared retention interval to the rows in one collection.
<!-- qrh:intro:end -->


## Limits

- **Property.** Set `collection.ttl.seconds` to a positive duration in seconds. Ordinary inserted rows age from their insertion time, so rows inserted at different times expire at different times.
- **One policy.** A collection cannot set both `collection.ttl.seconds` and `ttl_field`. Drop the old property before switching modes.
- **Storage.** Search and Query can stop returning a row before the compaction that rewrites its segment.

## Example

Two ordinary rows are inserted an hour apart, with a two-hour retention window.

| Inserted | Deadline under collection-level TTL |
| --- | --- |
| 09:00 | 11:00 |
| 10:00 | 12:00 |

<!-- qrh:connections:start -->
## Connections

- **Changes results of →** [Search](../../operations/search.md)

  Search excludes eligible rows once their retention interval has elapsed. Age is evaluated against the read’s time.

  [Released collection TTL visibility test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L86-L135)

- **Changes results of →** [Query](../../operations/query.md)

  Query excludes expired rows even when they match its filter. The row’s retention interval has elapsed for that read.

  [Released collection TTL visibility test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L86-L135)

- **Reclaimed by →** [Compaction](../compaction.md)

  A later rewrite can omit rows past the shared retention interval. The compaction must process the affected segments.

  [Released compaction age calculation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/compaction/entity_filter.go#L104-L121) · [Released segment rewrite](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datanode/compactor/mix_compactor.go#L337-L390)

- **Mutually exclusive with →** [Entity-level TTL](entity-ttl.md)

  Collection-level TTL applies a common duration from each row’s insertion time. Milvus rejects `ttl_field` and `collection.ttl.seconds` together on the same collection.

  [Released creation check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L360-L374) · [Released alteration test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1765-L1790) · [Released duration check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datanode/compactor/compactor_common.go#L568-L581)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-20.

- [TTL guide](https://milvus.io/docs/set-collection-ttl.md)
- [Released collection TTL property validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L326-L340)
- [Released collection TTL visibility test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L86-L135)
- [Released compaction age calculation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/compaction/entity_filter.go#L104-L121)
- [Released creation check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L360-L374)
<!-- qrh:sources:end -->
