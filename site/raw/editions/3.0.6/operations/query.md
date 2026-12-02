---
id: "query"
parent: "operations"
kind: "leaf"
title: "Query"
summary: "Reads fields from rows matching a filter."
edition: "3.0.6"
aliases: ["filter records", "scalar query", "find matching rows", "condition", "read fields"]
applicability: "A loaded collection or partition with the requested filter and output fields available."
decision:
  question: How far can I page through matching rows?
  answer: For paginated Query, `offset` plus `limit` can reach 16,384 by default in ordinary mode. The cap
    applies even if more rows match. If you already know the primary keys, use [Get](get.md) to retrieve
    those rows directly.
  evidence:
    - query-page-window
    - query-window-config
    - get-fields
    - get-query
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [query-page-window, query-window-config, get-fields, get-query, "query-guide", "query-scalars", "query-unloaded", "load-fields"]
relationships:
  - id: "query-requires-load"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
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

## How far can I page through matching rows?

For paginated Query, `offset` plus `limit` can reach 16,384 by default in ordinary mode. The cap applies even if more rows match. If you already know the primary keys, use [Get](get.md) to retrieve those rows directly.

[Released paginated Query check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dql/task_query.go#L468-L492) · [Released Query limits by collection mode](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/quota_param.go#L1478-L1493) · [Released Get projection test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L4714-L4750) · [Released Get delegation to Query](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/milvusclient/read.go#L427-L429)
<!-- qrh:intro:end -->


## Limits

- **Selection.** A scalar filter decides which rows match. Search handles nearest-vector ranking.
- **Fields.** Specify `output_fields` for the fields to return. Selective loading can restrict which fields Query can filter or return.
- **Visibility.** A row can satisfy the filter and still be absent because it is deleted, expired or outside the read’s visibility scope.
- **Pagination.** With a positive `limit`, the server checks the sum of `offset` and `limit`. The ordinary window defaults to 16,384. Collections using the `large_topk` query mode have a separate window that defaults to 1,000,000. [Released Query window settings](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/quota_param.go#L1478-L1493) · [Released pagination check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dql/task_query.go#L468-L492)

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

- **Results affected by →** [External collection](../collections-schema/external-collection.md)

  Query reads rows from the external collection’s last successful refresh. After refreshing, query a known source ID to confirm which version of a row is visible.

  [Refresh, index, load, query and search in the REST tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/restful_client_v2/testcases/test_external_collection_operations.py#L1094-L1136) · [Use a Dedicated collection as a Zilliz Cloud source](https://docs.zilliz.com/docs/use-collection-from-a-dedicated-cluster-as-data-source) · [Snapshot-backed external collections](https://milvus.io/docs/snapshot-use-cases.md#data-processing-with-external-collections)

- **Results affected by →** [Collection-level TTL](../data-lifecycle/retention/collection-ttl.md)

  Query excludes expired rows even when they match its filter. The row’s retention interval has elapsed for that read.

  [Released collection TTL visibility test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L86-L135)

- **Results affected by →** [Entity-level TTL](../data-lifecycle/retention/entity-ttl.md)

  Query skips expired rows even when they match its filter. The row has a deadline and the read evaluates it after expiry.

  [Released Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1156-L1197)

- **Can filter on →** [BOOL](../data-types/boolean.md)

  A Boolean field can be tested in a scalar Query condition. Use a Boolean comparison against the declared field.

  [Released Boolean Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L1663-L1705)

- **Can filter on →** [GEOMETRY](../data-types/geometry.md)

  Query can select rows by a spatial predicate on a GEOMETRY field. For a point-in-area test, give ST_WITHIN a valid polygon.

  [Released spatial Query with RTREE test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_geometry.py#L1038-L1059)

- **Can filter on →** [JSON](../data-types/json.md)

  Query can test JSON paths, and a missing or inapplicable path can evaluate to unknown. The predicate requires a specific value shape, such as an array for its length.

  [Released JSON path filtering test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/expressions/test_milvus_client_json_filtering.py#L216-L247)

- **Can filter on →** [TEXT](../data-types/text.md)

  Query can filter the field with TEXT_MATCH when match support is enabled. Enable enable_analyzer and enable_match for the field.

  [Released TEXT_MATCH setup test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_text_lob.py#L2295-L2327) · [Released TEXT filter guard](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/parser/planparserv2/parser_visitor.go#L101-L114)

- **Can reuse filters through →** [Expression Cache](../indexes-retrieval/expression-result-cache.md)

  A query can reuse predicate evaluation before it selects fields or counts matching rows. The expression and its bound values identify the same eligible filter on that segment.

  [Expression identity and segment eligibility](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/expression/ExprCacheHelper.h#L66-L118) · [Filtered retrieval plan](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/query/PlanProto.cpp#L850-L866) · [Read-time visibility and deletes](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/operator/MvccNode.cpp#L101-L116)

- **Results affected by →** [Import](bulk-import.md)

  Query can count the imported rows once the job completes and the read includes the new segments. For a collection loaded before the import, refresh the load and wait for it to finish.

  [Visibility before commit and after a load refresh](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/integration/import/2pc_import_test.go#L393-L430) · [Milvus file import workflow](https://milvus.io/docs/import-data.md)

- **Compare with →** [Get](get.md)

  Get selects rows by known primary keys. Query can select them by a condition on another loaded field. Choose the operation based on whether you already know the keys.

  [Released Get projection test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L4714-L4750) · [Released Get delegation to Query](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/milvusclient/read.go#L427-L429) · [Released scalar-filter Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L1608-L1660)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Released paginated Query check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dql/task_query.go#L468-L492)
- [Released Query limits by collection mode](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/quota_param.go#L1478-L1493)
- [Released Get projection test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L4714-L4750)
- [Released Get delegation to Query](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/milvusclient/read.go#L427-L429)
- [Query guide](https://milvus.io/docs/get-and-scalar-query.md)
- [Released scalar-filter Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L1608-L1660)
- [Released unloaded Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L4416-L4444)
- [Released selective-loading validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/metacache/meta_cache.go#L295-L329)
<!-- qrh:sources:end -->
