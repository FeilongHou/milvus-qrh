---
id: "float-vector"
parent: "data-types"
kind: "leaf"
title: "FLOAT_VECTOR"
summary: "Stores a fixed-length dense vector of 32-bit floating-point values."
edition: "3.0.6"
aliases: ["dense vector", "float32 vector", "embedding", "vector dimension"]
applicability: "A dense vector field declared with dim."
decision:
  question: Can I send a 384-component embedding to a 768-dimensional field?
  answer: "[Search](../operations/search.md) rejects that dimension mismatch. Each stored embedding and each
    query vector for this field must have 768 components. Use a field declared for 384 dimensions if that
    is what your model emits."
  evidence:
    - vector-dim
    - search-dim
    - vector-representation
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: ["dense-guide", "vector-representation", "vector-dim", "vector-max", "search-dim"]
relationships: []
---

<!-- qrh:intro:start -->
# FLOAT_VECTOR

Released 3.0.6

Stores a fixed-length dense vector of 32-bit floating-point values.

## Can I send a 384-component embedding to a 768-dimensional field?

[Search](../operations/search.md) rejects that dimension mismatch. Each stored embedding and each query vector for this field must have 768 components. Use a field declared for 384 dimensions if that is what your model emits.

[Released dimension validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L240-L284) · [Released Search dimension-mismatch test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search.py#L480-L496) · [Released FloatVector representation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L30-L42)
<!-- qrh:intro:end -->


## Limits

- **Shape.** Declare `dim` on the field. Values and query vectors for that field must match its length.
- **Range.** The released server accepts dimensions from 2 through `proxy.maxDimension`, which defaults to 32,768.
- **Representation.** Each component uses float32. Select the similarity metric when you design the vector index and Search request.

## Example

A catalog stores embeddings with 768 components.

| Input | Result |
| --- | --- |
| 768-component embedding | Matches the field’s dimension |
| 384-component query embedding | Search rejects the dimensional mismatch |

<!-- qrh:connections:start -->
## Connections

- **Can be indexed with →** [AUTOINDEX](../indexes-retrieval/autoindex.md)

  The same dense embedding can use different physical indexes across installations. Milvus selects the configured dense index when a FLOAT_VECTOR field uses AUTOINDEX.

  [Vector index selection by field type](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_index.go#L358-L393) · [Dense vector defaults without CUDA](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/autoindex_param_nocuda.go#L17-L29) · [Dense vector defaults with CUDA](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/autoindex_param_cuda.go#L17-L29)

- **Searchable by →** [Search](../operations/search.md)

  Search compares the input against dense float32 vectors. The requested field is FLOAT_VECTOR and the input matches its dimension.

  [Released Search dimension-mismatch test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search.py#L480-L496) · [Released FloatVector representation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L30-L42)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Dense-vector guide](https://milvus.io/docs/dense-vector.md)
- [Released FloatVector representation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L30-L42)
- [Released dimension validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L240-L284)
- [Released maximum dimension setting](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/configs/milvus.yaml#L432-L437)
- [Released Search dimension-mismatch test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search.py#L480-L496)
<!-- qrh:sources:end -->
