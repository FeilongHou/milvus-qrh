---
id: "bfloat16-vector"
parent: "data-types"
kind: "leaf"
title: "BFLOAT16_VECTOR"
summary: "Stores a fixed-length dense vector of bfloat16 values."
edition: "3.0.6"
aliases: ["bf16 vector", "bfloat16", "brain float vector"]
applicability: "A dense vector field declared with dim and the bfloat16 representation."
decision:
  question: Can I reuse FLOAT16 bytes in this field?
  answer: BFLOAT16 and [FLOAT16_VECTOR](float16-vector.md) both use two bytes per component. Their bit
    layouts differ. Convert your model output to bfloat16 and keep the declared dimension when supplying
    vectors for [Search](../operations/search.md).
  evidence:
    - type-half-representation
    - vector-dim
    - type-bfloat-search
    - half-encodings
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [half-encodings, "dense-guide", "types-enum", "type-half-representation", "type-bfloat-search", "vector-dim", "vector-max"]
relationships: []
---

<!-- qrh:intro:start -->
# BFLOAT16_VECTOR

Released 3.0.6

Stores a fixed-length dense vector of bfloat16 values.

## Can I reuse FLOAT16 bytes in this field?

BFLOAT16 and [FLOAT16_VECTOR](float16-vector.md) both use two bytes per component. Their bit layouts differ. Convert your model output to bfloat16 and keep the declared dimension when supplying vectors for [Search](../operations/search.md).

[Released float16 and bfloat16 representations](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L49-L99) · [Released dimension validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L240-L284) · [Released BFLOAT16_VECTOR Search test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_v2.py#L203-L234) · [Released half-precision conversion routines](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/convension.go#L115-L154)
<!-- qrh:intro:end -->

## Limits

- **Shape.** Declare `dim` from 2 through `proxy.maxDimension`, which defaults to 32,768. Insert values and queries must match the field’s dimension.
- **Representation.** Use bfloat16 values in the field. Float16 and bfloat16 each occupy two bytes per component and encode different numbers.
- **Raw size.** Two bytes per component for the vector values. Index and storage overhead depend on the deployment and index.

## Example

An embedding has 768 components.

| Representation | Raw vector bytes |
| --- | --- |
| BFLOAT16_VECTOR | 1,536 bytes |
| FLOAT_VECTOR | 3,072 bytes |

<!-- qrh:connections:start -->
## Connections

- **Compare with →** [FLOAT16_VECTOR](float16-vector.md)

  Binary16 has more significand precision and a narrower exponent range than bfloat16. Use the 16-bit encoding configured for the field.

  [Released float16 and bfloat16 representations](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L49-L99) · [Released type identifiers](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/field.go#L168-L215)

- **Searchable by →** [Search](../operations/search.md)

  Search compares bfloat16 embeddings in the selected field. Match the field dimension and use the selected index metric.

  [Released float16 and bfloat16 representations](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L49-L99) · [Released BFLOAT16_VECTOR Search test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_v2.py#L203-L234) · [Released dimension validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L240-L284)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Released half-precision conversion routines](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/convension.go#L115-L154)
- [Dense-vector guide](https://milvus.io/docs/dense-vector.md)
- [Released type identifiers](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/field.go#L168-L215)
- [Released float16 and bfloat16 representations](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L49-L99)
- [Released BFLOAT16_VECTOR Search test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_v2.py#L203-L234)
- [Released dimension validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L240-L284)
- [Released maximum dimension setting](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/configs/milvus.yaml#L432-L437)
<!-- qrh:sources:end -->
