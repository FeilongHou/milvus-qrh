---
id: "query"
parent: "operations"
kind: "leaf"
title: "Query"
summary: "Reads fields from rows matching a filter."
edition: "3.0.6"
aliases: ["filter records", "scalar query", "find matching rows", "condition", "read fields"]
applicability: "A loaded collection or partition with the requested filter and output fields available."
review: {"status": "reviewed against sources", "date": "2026-11-20"}
sources: ["query-guide", "query-scalars", "query-unloaded", "load-fields"]
relationships:
  - id: "query-requires-load"
    predicate: "requires"
    target: "load-collection"
    explanation: "Query reads matching rows and their requested fields."
    condition: "Filter and output fields must be available in the loaded scope."
    scope: "Released 3.0.6 Query."
    evidence: ["query-unloaded", "load-fields"]
---

<!-- qrh:intro:start -->
# Query

Released 3.0.6

Reads fields from rows matching a filter.
<!-- qrh:intro:end -->


## Limits

- **Selection.** A scalar filter decides which rows match. Search handles nearest-vector ranking.
- **Fields.** Specify `output_fields` for the fields to return. Selective loading can restrict which fields Query can filter or return.
- **Visibility.** A row can satisfy the filter and still be absent because it is deleted, expired or outside the read’s visibility scope.

## Example

A dashboard needs all active products in a chosen category.

| Input | Result |
| --- | --- |
| Category and status filters | Rows satisfying both conditions |
| Title and price as output fields | Those fields on the returned rows |
| Expired row with matching values | Excluded by the TTL policy |

<!-- qrh:connections:start -->
## Connections

- **Requires →** [Load collection](../data-lifecycle/load-collection.md)

  Query reads matching rows and their requested fields. Filter and output fields must be available in the loaded scope.

  [Released unloaded Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L4416-L4444) · [Released selective-loading validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/metacache/meta_cache.go#L295-L329)

- **Results affected by →** [Collection-level TTL](../data-lifecycle/retention/collection-ttl.md)

  Query excludes expired rows even when they match its filter. The row’s retention interval has elapsed for that read.

  [Released collection TTL visibility test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L86-L135)

- **Results affected by →** [Entity-level TTL](../data-lifecycle/retention/entity-ttl.md)

  Query skips expired rows even when they match its filter. The row has a deadline and the read evaluates it after expiry.

  [Released Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1156-L1197)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-20.

- [Query guide](https://milvus.io/docs/get-and-scalar-query.md)
- [Released scalar-filter Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L1608-L1660)
- [Released unloaded Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L4416-L4444)
- [Released selective-loading validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/metacache/meta_cache.go#L295-L329)
<!-- qrh:sources:end -->
