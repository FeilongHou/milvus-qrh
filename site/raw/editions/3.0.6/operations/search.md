---
id: "search"
parent: "operations"
kind: "leaf"
title: "Search"
summary: "Ranks similar entities for a query vector."
edition: "3.0.6"
aliases: ["nearest vectors", "find similar rows", "vector search", "similarity", "ann", "top k"]
applicability: "A loaded vector field with a compatible index, input vector and metric."
review: {"status": "reviewed against sources", "date": "2026-11-20"}
sources: ["search-guide", "search-dim", "search-metric", "search-unloaded", "vector-representation"]
relationships:
  - id: "search-requires-load"
    predicate: "requires"
    target: "load-collection"
    explanation: "A vector Search reads from loaded segments."
    condition: "Load the indexed vector field and any fields used by the request."
    scope: "Released 3.0.6 Search."
    evidence: ["search-unloaded", "load-indexes"]
  - id: "search-targets-float-vector"
    predicate: "can_target"
    target: "float-vector"
    explanation: "Search compares the input against dense float32 vectors."
    condition: "The requested field is FLOAT_VECTOR and the input matches its dimension."
    scope: "Search on a FLOAT_VECTOR field."
    evidence: ["search-dim", "vector-representation"]
---

<!-- qrh:intro:start -->
# Search

Released 3.0.6

Ranks similar entities for a query vector.
<!-- qrh:intro:end -->


## Limits

- **Field and dimension.** Target the intended vector field. Its type and length must match the input.
- **Metric.** Use the index’s similarity metric. An explicit mismatched `metric_type` is rejected.
- **Candidate set.** Filtering, load state, consistency and expiry can change which rows are eligible. Approximate indexes can also affect ranking and recall.

## Example

You have an embedding for a new product.

| Request | What you get |
| --- | --- |
| Search with the embedding | A ranked list of similar products |
| Search with an added category filter | Similar products within that category |
| Query with the category filter | Rows matching the category condition |

<!-- qrh:connections:start -->
## Connections

- **Requires →** [Load collection](../data-lifecycle/load-collection.md)

  A vector Search reads from loaded segments. Load the indexed vector field and any fields used by the request.

  [Released Search loading test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_load.py#L79-L122) · [Released load and index requirements](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L3248-L3298)

- **Can search →** [FLOAT_VECTOR](../data-types/float-vector.md)

  Search compares the input against dense float32 vectors. The requested field is FLOAT_VECTOR and the input matches its dimension.

  [Released Search dimension-mismatch test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search.py#L480-L496) · [Released FloatVector representation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L30-L42)

- **Results affected by →** [Collection-level TTL](../data-lifecycle/retention/collection-ttl.md)

  Search excludes eligible rows once their retention interval has elapsed. Age is evaluated against the read’s time.

  [Released collection TTL visibility test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L86-L135)

- **Results affected by →** [Entity-level TTL](../data-lifecycle/retention/entity-ttl.md)

  Vector Search excludes expired rows with or without a user-supplied filter. The row has a deadline and the read evaluates it after expiry.

  [Released Search tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1200-L1301)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-20.

- [Basic vector search guide](https://milvus.io/docs/single-vector-search.md)
- [Released Search dimension-mismatch test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search.py#L480-L496)
- [Released Search metric-mismatch test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search.py#L545-L561)
- [Released Search loading test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_load.py#L79-L122)
- [Released FloatVector representation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L30-L42)
<!-- qrh:sources:end -->
