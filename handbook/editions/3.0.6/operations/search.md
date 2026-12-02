---
id: "search"
parent: "operations"
kind: "leaf"
title: "Search"
summary: "Ranks entities by similarity or, for BM25 full-text search, by relevance to the query text."
edition: "3.0.6"
aliases: ["nearest vectors", "find similar rows", "vector search", "similarity", "ann", "top k"]
applicability: "A loaded, indexed vector field. The field and any search function determine the input."
decision:
  question: Do I need to send a vector if I already have a product ID?
  answer: For a stored embedding, supply the existing [primary
    key](../collections-schema/identity/primary-key.md) using `ids` and select its vector field. Milvus
    ranks neighbors using that row’s vector. Send either IDs or query data in one request.
  evidence:
    - search-pk-input
    - search-pk-exclusive
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [search-pk-input, search-pk-exclusive, search-page-window, search-window-config, "search-guide", "full-text-search-guide", "search-dim", "search-metric", "search-unloaded", "vector-representation", "type-binary-representation", "vector-dim", "type-sparse-metric", "type-text-bm25"]
relationships:
  - id: "search-requires-load"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "requires"
    target: "load-collection"
    explanation: "A vector Search reads from loaded segments."
    condition: "Load the indexed vector field and any fields used by the request."
    scope: "Released 3.0.6 Search."
    evidence: ["search-unloaded", "load-indexes"]
  - id: "search-targets-float-vector"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "can_target"
    target: "float-vector"
    explanation: "Search compares the input against dense float32 vectors."
    condition: "The requested field is FLOAT_VECTOR and the input matches its dimension."
    scope: "Search on a FLOAT_VECTOR field."
    evidence: ["search-dim", "vector-representation"]
  - id: "search-can-target-float16-vector"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "can_target"
    target: "float16-vector"
    explanation: "Search compares binary16 embeddings in the selected field."
    condition: "Send a matching vector shape and use the selected index metric."
    scope: "An indexed vector field in the loaded collection."
    evidence: [type-half-representation, vector-dim]
  - id: "search-can-target-bfloat16-vector"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "can_target"
    target: "bfloat16-vector"
    explanation: "Search compares bfloat16 embeddings in the selected field."
    condition: "Match the field dimension and use the selected index metric."
    scope: "An indexed vector field in the loaded collection."
    evidence: [type-half-representation, type-bfloat-search, vector-dim]
  - id: "search-can-target-int8-vector"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "can_target"
    target: "int8-vector"
    explanation: "Search can compare signed-byte embeddings."
    condition: "Use an index that supports INT8_VECTOR and input matching the field dimension."
    scope: "An indexed vector field in the loaded collection."
    evidence: [type-int8-index, type-int8-vector]
  - id: "search-can-target-binary-vector"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "can_target"
    target: "binary-vector"
    explanation: "Search compares packed bits using a binary-compatible metric."
    condition: "Match the field bit length and the metric of its index."
    scope: "An indexed vector field in the loaded collection."
    evidence: [type-binary-metrics, type-binary-representation]
  - id: "struct-array-search-elements"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "can_target"
    target: "struct-array"
    explanation: "Search can rank the vector subfield at the struct-element level and return the element offset."
    condition: "Address the indexed vector subfield and use a compatible query and metric."
    scope: "Element-level Search within StructArray."
    evidence: ["type-struct-schema", "type-struct-element-search"]
  - id: "sparse-vector-searchable"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "can_target"
    target: "sparse-vector"
    explanation: "The sparse index compares sparse queries with sparse field values."
    condition: "Use the metric and request shape of the target index. Use IP for manually supplied sparse embeddings or the BM25 function path for text."
    scope: "Sparse inverted indexes."
    evidence: ["type-sparse-metric", "type-text-bm25", "type-sparse-overlap"]
  - id: search-uses-existing-primary-key
    predicate: uses_key
    target: primary-key
    explanation: Search can use the stored vector of an existing row as its query vector.
    condition: Supply the primary key through ids and select the indexed vector field. Supplying query data in
      the same request is rejected.
    scope: Search by primary key.
    evidence:
      - search-pk-input
      - search-pk-exclusive
    review:
      status: reviewed against sources
      date: 2026-11-30
      revision: 63100f8f5b4b675a12fe78fc9673b005ee318731
---

<!-- qrh:intro:start -->
# Search

Released 3.0.6

Ranks entities by similarity or, for BM25 full-text search, by relevance to the query text.

## Do I need to send a vector if I already have a product ID?

For a stored embedding, supply the existing [primary key](../collections-schema/identity/primary-key.md) using `ids` and select its vector field. Milvus ranks neighbors using that row’s vector. Send either IDs or query data in one request.

[Released search by stored primary key](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_by_pk.py#L168-L200) · [Released mutually exclusive search inputs](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_by_pk.py#L462-L490)
<!-- qrh:intro:end -->


## Limits

- **Dense or binary vectors.** Match the target field’s dimension. For a binary field, `dim` counts bits. A 128-bit field takes 16 packed bytes per query vector.
- **Application-supplied sparse vectors.** Supply weighted coordinates for the `SPARSE_FLOAT_VECTOR` field and use inner product (IP). The schema omits `dim`.
- **BM25 full-text search.** Send the query as plain text and target the sparse output of the [BM25 function](../indexes-retrieval/bm25-function.md). Milvus analyzes the text and scores documents using BM25. [Released raw-text Search test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_text_lob.py#L1033-L1056)
- **Metric.** Use the index’s similarity metric. An explicit mismatched `metric_type` is rejected.
- **Search by ID.** An existing row’s primary key can supply its stored vector for a neighbor search. Sending both `ids` and `data` fails validation. [Released search-by-ID test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_by_pk.py#L168-L200) · [Released input check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_by_pk.py#L462-L490)
- **Pagination.** In ordinary single-vector Search, the requested hit count plus `offset` must fit the top-K cap. It defaults to 16,384. Collections using the `large_topk` query mode have a separate cap that defaults to 1,000,000. [Released Search limits](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/quota_param.go#L1445-L1465) · [Released Search pagination check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dql/search_util.go#L530-L551)
- **Candidate set.** Filtering, load state, consistency and expiry can change which rows are eligible. Approximate indexes can also affect ranking and recall.

## Example

You want to find similar products in a catalog. Choose the search field based on what you have.

| Your input | Search field | How products rank |
| --- | --- | --- |
| A 128-component embedding | A 128-dimensional `FLOAT_VECTOR` field | By vector similarity under the index metric |
| Weighted terms from your sparse model | The `SPARSE_FLOAT_VECTOR` field populated by that model | By inner product over shared coordinates |
| The words “wireless headphones” | The sparse output field of the BM25 function | By relevance to the analyzed query terms |
| The ID of a product already in the catalog | Its stored embedding field | By similarity to that product’s vector |

Add a category filter to rank only matching products. To retrieve products by category alone, use [Query](query.md).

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

- **Uses →** [Primary key](../collections-schema/identity/primary-key.md)

  Search can use the stored vector of an existing row as its query vector. Supply the primary key through ids and select the indexed vector field. Supplying query data in the same request is rejected.

  [Released search by stored primary key](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_by_pk.py#L168-L200) · [Released mutually exclusive search inputs](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_by_pk.py#L462-L490)

- **Results affected by →** [Collection-level TTL](../data-lifecycle/retention/collection-ttl.md)

  Search excludes eligible rows once their retention interval has elapsed. Age is evaluated against the read’s time.

  [Released collection TTL visibility test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L86-L135)

- **Results affected by →** [Entity-level TTL](../data-lifecycle/retention/entity-ttl.md)

  Vector Search excludes expired rows with or without a user-supplied filter. The row has a deadline and the read evaluates it after expiry.

  [Released Search tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1200-L1301)

- **Can filter on →** [ARRAY](../data-types/array.md)

  ARRAY_CONTAINS can restrict the candidates for a vector search. The filter tests a value of the array element type.

  [Released ARRAY element types](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/field_schema.go#L108-L130) · [Released ARRAY filter test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_array.py#L93-L113)

- **Results affected by →** [AUTOINDEX](../indexes-retrieval/autoindex.md)

  Search uses the index metric to rank neighbors. On Zilliz Cloud, the search level also influences how many of the true nearest neighbors the search finds. If a request specifies a metric, it must match the indexed field.

  [Released Search metric-mismatch test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search.py#L545-L561) · [Zilliz Cloud search levels and recall estimates](https://docs.zilliz.com/docs/tune-recall-rate)

- **Can rank text with →** [BM25 function](../indexes-retrieval/bm25-function.md)

  Search analyzes the query text and ranks matches on the generated sparse field. The request targets the BM25 output field with the BM25 metric.

  [Released TEXT to BM25 test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_text_lob.py#L1033-L1085) · [BM25 index defaults and metric check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/indexparamcheck/index_params_validation.go#L78-L105)

- **Can reuse filters through →** [Expression Cache](../indexes-retrieval/expression-result-cache.md)

  A filtered vector search can reuse which rows pass a predicate. It ranks the visible candidates against the current query vector. The same eligible filter is evaluated on the same segment and row snapshot.

  [Expression identity and segment eligibility](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/expression/ExprCacheHelper.h#L66-L118) · [Standard filtered vector search plan](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/query/PlanProto.cpp#L759-L801)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Released search by stored primary key](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_by_pk.py#L168-L200)
- [Released mutually exclusive search inputs](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_by_pk.py#L462-L490)
- [Released Search pagination check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dql/search_util.go#L530-L551)
- [Released Search limits by collection mode](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/quota_param.go#L1445-L1465)
- [Basic vector search guide](https://milvus.io/docs/single-vector-search.md)
- [Full-text search guide](https://milvus.io/docs/full-text-search.md)
- [Released Search dimension-mismatch test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search.py#L480-L496)
- [Released Search metric-mismatch test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search.py#L545-L561)
- [Released Search loading test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_load.py#L79-L122)
- [Released FloatVector representation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L30-L42)
- [Released bit-count representation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L101-L117)
- [Released dimension validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L240-L284)
- [Released sparse metric validation test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_sparse_inverted_index.py#L1042-L1057)
- [Released TEXT to BM25 test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_text_lob.py#L1033-L1085)
<!-- qrh:sources:end -->
