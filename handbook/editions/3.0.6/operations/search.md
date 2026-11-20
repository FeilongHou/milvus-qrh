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
  - id: "search-can-target-float16-vector"
    predicate: "can_target"
    target: "float16-vector"
    explanation: "Search compares binary16 embeddings in the selected field."
    condition: "Send a matching vector shape and use the selected index metric."
    scope: "An indexed vector field in the loaded collection."
    evidence: [type-half-representation, vector-dim]
  - id: "search-can-target-bfloat16-vector"
    predicate: "can_target"
    target: "bfloat16-vector"
    explanation: "Search compares bfloat16 embeddings in the selected field."
    condition: "Match the field dimension and use the selected index metric."
    scope: "An indexed vector field in the loaded collection."
    evidence: [type-half-representation, type-bfloat-search, vector-dim]
  - id: "search-can-target-int8-vector"
    predicate: "can_target"
    target: "int8-vector"
    explanation: "Search can compare signed-byte embeddings."
    condition: "Use an index that supports INT8_VECTOR and input matching the field dimension."
    scope: "An indexed vector field in the loaded collection."
    evidence: [type-int8-index, type-int8-vector]
  - id: "search-can-target-binary-vector"
    predicate: "can_target"
    target: "binary-vector"
    explanation: "Search compares packed bits using a binary-compatible metric."
    condition: "Match the field bit length and the metric of its index."
    scope: "An indexed vector field in the loaded collection."
    evidence: [type-binary-metrics, type-binary-representation]
  - id: "struct-array-search-elements"
    predicate: "can_target"
    target: "struct-array"
    explanation: "Search can rank the vector subfield at the struct-element level and return the element offset."
    condition: "Address the indexed vector subfield and use a compatible query and metric."
    scope: "Element-level Search within StructArray."
    evidence: ["type-struct-schema", "type-struct-element-search"]
  - id: "sparse-vector-searchable"
    predicate: "can_target"
    target: "sparse-vector"
    explanation: "The sparse index compares sparse queries with sparse field values."
    condition: "Use the metric and request shape of the target index. Use IP for manually supplied sparse embeddings or the BM25 function path for text."
    scope: "Sparse inverted indexes."
    evidence: ["type-sparse-metric", "type-text-bm25", "type-sparse-overlap"]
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

- **Can search →** [FLOAT16_VECTOR](../data-types/float16-vector.md)

  Search compares binary16 embeddings in the selected field. Send a matching vector shape and use the selected index metric.

  [Released float16 and bfloat16 representations](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L49-L99) · [Released dimension validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L240-L284)

- **Can search →** [BFLOAT16_VECTOR](../data-types/bfloat16-vector.md)

  Search compares bfloat16 embeddings in the selected field. Match the field dimension and use the selected index metric.

  [Released float16 and bfloat16 representations](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L49-L99) · [Released BFLOAT16_VECTOR Search test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_v2.py#L203-L234) · [Released dimension validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L240-L284)

- **Can search →** [INT8_VECTOR](../data-types/int8-vector.md)

  Search can compare signed-byte embeddings. Use an index that supports INT8_VECTOR and input matching the field dimension.

  [Released INT8_VECTOR index checks](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_index.py#L200-L246) · [Released signed-byte vector representation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L135-L151)

- **Can search →** [BINARY_VECTOR](../data-types/binary-vector.md)

  Search compares packed bits using a binary-compatible metric. Match the field bit length and the metric of its index.

  [Released binary flat index metric test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/indexparamcheck/bin_flat_checker_test.go#L23-L76) · [Released bit-count representation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L101-L117)

- **Can search →** [StructArray](../data-types/struct-array.md)

  Search can rank the vector subfield at the struct-element level and return the element offset. Address the indexed vector subfield and use a compatible query and metric.

  [Released StructArray schema validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L628-L673) · [Released StructArray element Search test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_struct_array_nullable.py#L4140-L4176)

- **Can search →** [SPARSE_FLOAT_VECTOR](../data-types/sparse-vector.md)

  The sparse index compares sparse queries with sparse field values. Use the metric and request shape of the target index. Use IP for manually supplied sparse embeddings or the BM25 function path for text.

  [Released sparse metric validation test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_sparse_inverted_index.py#L1042-L1057) · [Released TEXT to BM25 test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_text_lob.py#L1033-L1085) · [Released SINDI empty and disjoint query tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_sparse_inverted_index.py#L312-L332)

- **Results affected by →** [Collection-level TTL](../data-lifecycle/retention/collection-ttl.md)

  Search excludes eligible rows once their retention interval has elapsed. Age is evaluated against the read’s time.

  [Released collection TTL visibility test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L86-L135)

- **Results affected by →** [Entity-level TTL](../data-lifecycle/retention/entity-ttl.md)

  Vector Search excludes expired rows with or without a user-supplied filter. The row has a deadline and the read evaluates it after expiry.

  [Released Search tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1200-L1301)

- **Can filter on →** [ARRAY](../data-types/array.md)

  ARRAY_CONTAINS can restrict the candidates for a vector search. The filter tests a value of the array element type.

  [Released ARRAY element types](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/field_schema.go#L108-L130) · [Released ARRAY filter test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_array.py#L93-L113)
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
