---
id: "int8-vector"
parent: "data-types"
kind: "leaf"
title: "INT8_VECTOR"
summary: "Stores a fixed-length embedding of signed bytes."
edition: "3.0.6"
aliases: ["8-bit vector", "int8 embedding", "signed byte vector", "quantized vector"]
applicability: "A dense vector field declared with dim and populated with signed 8-bit components."
decision:
  question: Can I use unsigned byte embeddings here?
  answer: Each component must represent a signed value from −128 to 127. Use the same encoding and dimension
    at write time and in [Search](../operations/search.md), with an index that accepts INT8_VECTOR.
  evidence:
    - type-int8-vector
    - type-int8-index
    - vector-dim
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: ["dense-guide", "types-enum", "type-int8-vector", "type-int8-index", "vector-dim", "vector-max"]
relationships: []
---

<!-- qrh:intro:start -->
# INT8_VECTOR

Released 3.0.6

Stores a fixed-length embedding of signed bytes.

## Can I use unsigned byte embeddings here?

Each component must represent a signed value from −128 to 127. Use the same encoding and dimension at write time and in [Search](../operations/search.md), with an index that accepts INT8_VECTOR.

[Released signed-byte vector representation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L135-L151) · [Released INT8_VECTOR index checks](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_index.py#L200-L246) · [Released dimension validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L240-L284)
<!-- qrh:intro:end -->

## Limits

- **Shape.** Declare `dim` from 2 through `proxy.maxDimension`, which defaults to 32,768. Each component is a signed value from −128 to 127.
- **Encoding.** Supply a signed-byte embedding. An application converting float embeddings needs a consistent quantization method for inserts and queries.
- **Index support.** Choose an index that explicitly accepts INT8_VECTOR. The released tests cover a COSINE setup and rejection of incompatible indexes.

## Example

An application has a 768-component signed-byte embedding.

| Field | Interpretation |
| --- | --- |
| INT8_VECTOR with dimension 768 | One embedding, 768 raw bytes |
| INT8 | One signed integer |

<!-- qrh:connections:start -->
## Connections

- **Compare with →** [INT8](int8.md)

  INT8 holds one value. INT8_VECTOR holds a fixed-length vector of signed bytes. Choose the scalar type for one number and the vector type for similarity search.

  [Released integer write validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1138-L1165) · [Released signed-byte vector representation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L135-L151)

- **Searchable by →** [Search](../operations/search.md)

  Search can compare signed-byte embeddings. Use an index that supports INT8_VECTOR and input matching the field dimension.

  [Released INT8_VECTOR index checks](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_index.py#L200-L246) · [Released signed-byte vector representation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L135-L151)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Dense-vector guide](https://milvus.io/docs/dense-vector.md)
- [Released type identifiers](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/field.go#L168-L215)
- [Released signed-byte vector representation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L135-L151)
- [Released INT8_VECTOR index checks](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_index.py#L200-L246)
- [Released dimension validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L240-L284)
- [Released maximum dimension setting](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/configs/milvus.yaml#L432-L437)
<!-- qrh:sources:end -->
