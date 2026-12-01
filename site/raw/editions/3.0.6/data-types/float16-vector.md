---
id: "float16-vector"
parent: "data-types"
kind: "leaf"
title: "FLOAT16_VECTOR"
summary: "Stores a fixed-length dense vector of binary16 values."
edition: "3.0.6"
aliases: ["fp16 vector", "float16", "half precision vector", "halfvec"]
applicability: "A dense vector field declared with dim and the binary16 representation."
decision:
  question: What changes if I store embeddings in half precision?
  answer: Converting to binary16 rounds components and can overflow its finite range.
    [BFLOAT16_VECTOR](bfloat16-vector.md) uses the same two bytes per component with a wider exponent
    range and fewer precision bits. Choose the encoding when you define the field.
  evidence:
    - type-half-representation
    - half-encodings
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [half-encodings, "dense-guide", "types-enum", "type-half-representation", "vector-dim", "vector-max"]
relationships:
  - id: "float16-compares-bfloat16"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "compare_with"
    target: "bfloat16-vector"
    explanation: "Binary16 has more significand precision and a narrower exponent range than bfloat16."
    condition: "Use the 16-bit encoding configured for the field."
    scope: "Dense vector representations."
    evidence: ["type-half-representation", "types-enum"]
---

<!-- qrh:intro:start -->
# FLOAT16_VECTOR

Released 3.0.6

Stores a fixed-length dense vector of binary16 values.

## What changes if I store embeddings in half precision?

Converting to binary16 rounds components and can overflow its finite range. [BFLOAT16_VECTOR](bfloat16-vector.md) uses the same two bytes per component with a wider exponent range and fewer precision bits. Choose the encoding when you define the field.

[Released float16 and bfloat16 representations](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L49-L99) · [Released half-precision conversion routines](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/convension.go#L115-L154)
<!-- qrh:intro:end -->

## Limits

- **Shape.** Declare `dim` from 2 through `proxy.maxDimension`, which defaults to 32,768. Insert values and queries must match the field’s dimension.
- **Representation.** Use float16 values in the field. Casting from float32 rounds values and can overflow the smaller finite range.
- **Raw size.** Two bytes per component for the vector values. Index and storage overhead depend on the deployment and index.

## Example

An embedding has 768 components.

| Representation | Raw vector bytes |
| --- | --- |
| FLOAT16_VECTOR | 1,536 bytes |
| FLOAT_VECTOR | 3,072 bytes |

<!-- qrh:connections:start -->
## Connections

- **Compare with →** [BFLOAT16_VECTOR](bfloat16-vector.md)

  Binary16 has more significand precision and a narrower exponent range than bfloat16. Use the 16-bit encoding configured for the field.

  [Released float16 and bfloat16 representations](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L49-L99) · [Released type identifiers](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/field.go#L168-L215)

- **Searchable by →** [Search](../operations/search.md)

  Search compares binary16 embeddings in the selected field. Send a matching vector shape and use the selected index metric.

  [Released float16 and bfloat16 representations](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L49-L99) · [Released dimension validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L240-L284)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Released half-precision conversion routines](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/convension.go#L115-L154)
- [Dense-vector guide](https://milvus.io/docs/dense-vector.md)
- [Released type identifiers](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/field.go#L168-L215)
- [Released float16 and bfloat16 representations](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L49-L99)
- [Released dimension validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L240-L284)
- [Released maximum dimension setting](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/configs/milvus.yaml#L432-L437)
<!-- qrh:sources:end -->
