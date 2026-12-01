---
id: "binary-vector"
parent: "data-types"
kind: "leaf"
title: "BINARY_VECTOR"
summary: "Stores a fixed-length packed bit vector."
edition: "3.0.6"
aliases: ["binary embedding", "bit vector", "packed bits", "bitset vector", "Hamming vector"]
applicability: "A vector field declared with a bit-count dim divisible by eight."
decision:
  question: How many bytes does a 128-dimensional fingerprint need?
  answer: Supply 16 packed bytes. `dim` counts bits and must be a multiple of eight. Use the same bit length
    for [Search](../operations/search.md) and a metric supported by the binary index, such as Hamming
    distance for BIN_FLAT.
  evidence:
    - vector-dim
    - type-binary-representation
    - type-binary-metrics
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: ["binary-guide", "types-enum", "type-binary-representation", "type-binary-metrics", "vector-dim", "vector-max"]
relationships: []
---

<!-- qrh:intro:start -->
# BINARY_VECTOR

Released 3.0.6

Stores a fixed-length packed bit vector.

## How many bytes does a 128-dimensional fingerprint need?

Supply 16 packed bytes. `dim` counts bits and must be a multiple of eight. Use the same bit length for [Search](../operations/search.md) and a metric supported by the binary index, such as Hamming distance for BIN_FLAT.

[Released dimension validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L240-L284) · [Released bit-count representation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L101-L117) · [Released binary flat index metric test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/indexparamcheck/bin_flat_checker_test.go#L23-L76)
<!-- qrh:intro:end -->

## Limits

- **Units.** Set `dim` in bits and use a multiple of eight. The upper bound is eight times `proxy.maxDimension`, or 262,144 bits with the default configuration.
- **Payload.** Use one byte per eight bits. Match the field’s bit length in a search request.
- **Index and metric.** Use a binary-compatible index and metric. The released binary flat checker accepts `HAMMING` and `JACCARD`.

## Example

A fingerprint has 128 bits.

| Declared dimension | Expected payload |
| --- | --- |
| 128 | 16 bytes |
| 16 | 2 bytes. This declares a shorter fingerprint |

<!-- qrh:connections:start -->
## Connections

- **Searchable by →** [Search](../operations/search.md)

  Search compares packed bits using a binary-compatible metric. Match the field bit length and the metric of its index.

  [Released binary flat index metric test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/indexparamcheck/bin_flat_checker_test.go#L23-L76) · [Released bit-count representation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L101-L117)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Binary-vector guide](https://milvus.io/docs/binary-vector.md)
- [Released type identifiers](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/field.go#L168-L215)
- [Released bit-count representation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L101-L117)
- [Released binary flat index metric test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/indexparamcheck/bin_flat_checker_test.go#L23-L76)
- [Released dimension validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L240-L284)
- [Released maximum dimension setting](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/configs/milvus.yaml#L432-L437)
<!-- qrh:sources:end -->
