---
id: autoindex
parent: indexes-retrieval
kind: leaf
title: AUTOINDEX
summary: Lets Milvus or Zilliz Cloud choose how to index a field. The vector metric still determines what counts as a close match.
edition: "3.0.6"
aliases: [auto index, automatic indexing, automatic index, Zilliz Cloud AUTOINDEX]
applicability: Self-managed Milvus 3.0.6 and Zilliz Cloud serving clusters. Cloud tuning options depend on the cluster and field type.
decision:
  question: What do I still choose when I use AUTOINDEX on Zilliz Cloud?
  answer: Choose the vector field and a similarity metric that fits your data. Cloud manages the underlying index. If [Search](../operations/search.md) misses too many of the nearest neighbors, raise `level` on the request and measure the latency. You can try another level with the same index.
  evidence: [cloud-autoindex, cloud-search-level, search-metric]
review: {status: reviewed against sources, date: "2026-12-02", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [auto-vector-options, auto-field-dispatch, auto-dense-cpu, auto-dense-gpu, auto-scalar-defaults, auto-sparse-selection, cloud-autoindex, cloud-build-level, cloud-search-level, cloud-collection-indexes, search-metric, bm25-index-params, bm25-index-origin, load-indexes]
relationships:
  - id: autoindex-search
    predicate: affects_results_of
    target: search
    explanation: Search uses the index metric to rank neighbors. On Zilliz Cloud, the search level also influences how many of the true nearest neighbors the search finds.
    condition: If a request specifies a metric, it must match the indexed field.
    scope: Dense vector search.
    evidence: [search-metric, cloud-search-level]
    review: {status: reviewed against sources, date: "2026-12-02", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: autoindex-float-vector
    predicate: indexes_field_type
    target: float-vector
    explanation: The same dense embedding can use different physical indexes across installations.
    condition: Milvus selects the configured dense index when a FLOAT_VECTOR field uses AUTOINDEX.
    scope: Self-managed Milvus 3.0.6.
    evidence: [auto-field-dispatch, auto-dense-cpu, auto-dense-gpu]
    review: {status: reviewed against sources, date: "2026-12-02", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: autoindex-bm25-function
    predicate: indexes_output_of
    target: bm25-function
    explanation: The generated sparse field selects the BM25 index configuration even if the request omits the metric.
    condition: The schema declares that field as the output of a BM25 function.
    scope: Sparse vector indexing in Milvus 3.0.6.
    evidence: [auto-sparse-selection, bm25-index-params, bm25-index-origin]
    review: {status: reviewed against sources, date: "2026-12-02", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: autoindex-load-collection
    predicate: can_supply_index_for
    target: load-collection
    explanation: An AUTOINDEX on a vector field satisfies the index requirement for loading that field.
    condition: Each vector field included in the load needs its own index.
    scope: Loading managed collections in Milvus 3.0.6.
    evidence: [auto-field-dispatch, load-indexes]
    review: {status: reviewed against sources, date: "2026-12-02", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
---

<!-- qrh:intro:start -->
# AUTOINDEX

Released 3.0.6

Lets Milvus or Zilliz Cloud choose how to index a field. The vector metric still determines what counts as a close match.

## What do I still choose when I use AUTOINDEX on Zilliz Cloud?

Choose the vector field and a similarity metric that fits your data. Cloud manages the underlying index. If [Search](../operations/search.md) misses too many of the nearest neighbors, raise `level` on the request and measure the latency. You can try another level with the same index.

[Zilliz Cloud AUTOINDEX](https://docs.zilliz.com/docs/autoindex-explained) · [Zilliz Cloud search levels and recall estimates](https://docs.zilliz.com/docs/tune-recall-rate) · [Released Search metric-mismatch test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search.py#L545-L561)
<!-- qrh:intro:end -->

## Limits

### Zilliz Cloud

- **Moving a dense vector index to Cloud.** An application can still request an index such as `IVF_FLAT` when it migrates. Cloud applies its managed vector index and tunes it for the cluster and data distribution. Keep the intended metric, such as `COSINE` for angular similarity. An index name in the client request does not pin the physical algorithm on Cloud. [Zilliz Cloud AUTOINDEX](https://docs.zilliz.com/docs/autoindex-explained)
- **Search effort is adjustable per request.** Start with the default `level` of 1. Increase it up to 10 to spend more work finding the true nearest neighbors. The gain in recall and the latency cost depend on the workload. To estimate recall during testing, set `enable_recall_calculation` on a basic, filtered or range search. Cloud compares the result with a second, higher-precision search, which adds work. [Zilliz Cloud search levels and recall estimates](https://docs.zilliz.com/docs/tune-recall-rate)
- **Index precision is a build-time choice.** Where available, `build_level` accepts 0 (capacity-first), 1 (balanced, the default) or 2 (precision-first). Changing it requires dropping and recreating the field’s index. The Cloud guide lists this option in public review for Milvus 2.6.x-compatible Dedicated clusters of the Performance-optimized, Capacity-optimized and Tiered-storage types, on `FLOAT_VECTOR`, `FLOAT16_VECTOR` and `BFLOAT16_VECTOR` fields. On Tiered-storage, the main effect is on recall because object storage holds most data. [Zilliz Cloud build levels and eligibility](https://docs.zilliz.com/docs/tune-index-build-level)
- **Scalar filters need their own index decision.** Indexing an embedding leaves ordinary scalar filter fields unindexed by default. When you request a scalar AUTOINDEX, Cloud uses the field type and, for some types, the number of distinct values. For example, a Boolean uses a bitmap. An indexed integer uses a bitmap below 100 distinct values and a sorted index at 100 or more. [Zilliz Cloud collection index setup](https://docs.zilliz.com/docs/manage-collections-console) · [Zilliz Cloud AUTOINDEX](https://docs.zilliz.com/docs/autoindex-explained)

### Self-managed Milvus 3.0.6

- **The installation supplies the index defaults.** For a dense float vector, the shipped non-CUDA build defaults to `HNSW_SQ` and the CUDA build to `GPU_CAGRA`. Both default to `COSINE`. With vector AUTOINDEX you may specify a compatible `metric_type`. To set algorithm-specific build parameters such as `nlist`, select a concrete index type. [Dense vector defaults without CUDA](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/autoindex_param_nocuda.go#L17-L29) · [Dense vector defaults with CUDA](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/autoindex_param_cuda.go#L17-L29) · [Vector AUTOINDEX build parameter validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_index.go#L317-L352) · [Vector index selection by field type](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_index.go#L358-L393)
- **Field type still matters.** A scalar Boolean defaults to `BITMAP`. An application-supplied sparse embedding uses inner product (`IP`), while a BM25 function output uses `BM25` for lexical ranking. Specifying BM25 on an ordinary sparse field is rejected. [Scalar AUTOINDEX type defaults](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/autoindex_param.go#L229-L245) · [Sparse index selection by metric and function](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/indexparamcheck/index_params_validation.go#L189-L205) · [BM25 metric validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_index.go#L451-L457)

## Example

A catalog uses cosine similarity to recommend ten products. After migration to Zilliz Cloud, the team keeps the same embeddings, metric and test queries. It compares search levels 1 and 4 against a reference list of the ten nearest products for each query. If a query recovers eight of its ten reference products, its recall at ten is 80%. The team can use the lowest level that meets its recall and latency targets without rebuilding the index. [Zilliz Cloud search levels and recall estimates](https://docs.zilliz.com/docs/tune-recall-rate)

<!-- qrh:connections:start -->
## Connections

- **Changes results of →** [Search](../operations/search.md)

  Search uses the index metric to rank neighbors. On Zilliz Cloud, the search level also influences how many of the true nearest neighbors the search finds. If a request specifies a metric, it must match the indexed field.

  [Released Search metric-mismatch test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search.py#L545-L561) · [Zilliz Cloud search levels and recall estimates](https://docs.zilliz.com/docs/tune-recall-rate)

- **Can index →** [FLOAT_VECTOR](../data-types/float-vector.md)

  The same dense embedding can use different physical indexes across installations. Milvus selects the configured dense index when a FLOAT_VECTOR field uses AUTOINDEX.

  [Vector index selection by field type](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_index.go#L358-L393) · [Dense vector defaults without CUDA](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/autoindex_param_nocuda.go#L17-L29) · [Dense vector defaults with CUDA](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/autoindex_param_cuda.go#L17-L29)

- **Can index the output of →** [BM25 function](bm25-function.md)

  The generated sparse field selects the BM25 index configuration even if the request omits the metric. The schema declares that field as the output of a BM25 function.

  [Sparse index selection by metric and function](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/indexparamcheck/index_params_validation.go#L189-L205) · [BM25 index defaults and metric check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/indexparamcheck/index_params_validation.go#L78-L105) · [Sparse index metric and function check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_index.go#L451-L457)

- **Can supply an index for →** [Load collection](../data-lifecycle/load-collection.md)

  An AUTOINDEX on a vector field satisfies the index requirement for loading that field. Each vector field included in the load needs its own index.

  [Vector index selection by field type](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_index.go#L358-L393) · [Released load and index requirements](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L3248-L3298)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-12-02.

- [Vector AUTOINDEX build parameter validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_index.go#L317-L352)
- [Vector index selection by field type](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_index.go#L358-L393)
- [Dense vector defaults without CUDA](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/autoindex_param_nocuda.go#L17-L29)
- [Dense vector defaults with CUDA](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/autoindex_param_cuda.go#L17-L29)
- [Scalar AUTOINDEX type defaults](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/autoindex_param.go#L229-L245)
- [Sparse index selection by metric and function](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/indexparamcheck/index_params_validation.go#L189-L205)
- [Zilliz Cloud AUTOINDEX](https://docs.zilliz.com/docs/autoindex-explained)
- [Zilliz Cloud build levels and eligibility](https://docs.zilliz.com/docs/tune-index-build-level)
- [Zilliz Cloud search levels and recall estimates](https://docs.zilliz.com/docs/tune-recall-rate)
- [Zilliz Cloud collection index setup](https://docs.zilliz.com/docs/manage-collections-console)
- [Released Search metric-mismatch test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search.py#L545-L561)
- [BM25 index defaults and metric check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/indexparamcheck/index_params_validation.go#L78-L105)
- [Sparse index metric and function check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_index.go#L451-L457)
- [Released load and index requirements](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L3248-L3298)
<!-- qrh:sources:end -->
