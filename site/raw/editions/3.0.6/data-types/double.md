---
id: "double"
parent: "data-types"
kind: "leaf"
title: "DOUBLE"
summary: "Stores one 64-bit floating-point number."
edition: "3.0.6"
aliases: ["float64", "double precision", "fp64", "64-bit float"]
applicability: "An approximate scalar numeric field or ARRAY element requiring more precision than FLOAT."
decision:
  question: Is DOUBLE exact enough for a monetary amount?
  answer: Many decimal fractions round in binary64. If every cent must survive a write and read exactly,
    store whole cents in [INT64](int64.md) and keep the scaled amount within its signed range.
  evidence:
    - type-float-width
    - type-integer-width
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [type-integer-width, "numeric-guide", "types-enum", "type-float-width", "type-float-finite", "type-write-checks"]
relationships:
  - id: "double-compares-int64"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "compare_with"
    target: "int64"
    explanation: "DOUBLE represents fractions approximately. INT64 preserves exact whole numbers within its signed range."
    condition: "Use INT64 if the input is a count or can be expressed in whole units."
    scope: "Scalar numeric fields."
    evidence: ["type-float-width", "type-integer-width"]
---

<!-- qrh:intro:start -->
# DOUBLE

Released 3.0.6

Stores one 64-bit floating-point number.

## Is DOUBLE exact enough for a monetary amount?

Many decimal fractions round in binary64. If every cent must survive a write and read exactly, store whole cents in [INT64](int64.md) and keep the scaled amount within its signed range.

[Released FLOAT and DOUBLE validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1167-L1193) · [Released integer write validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1138-L1165)
<!-- qrh:intro:end -->

## Limits

- **Precision.** DOUBLE stores binary64. Many decimal fractions are still approximate. Use INT64 in whole units when exact representation is required.
- **Special values.** Insert rejects NaN and infinity.

## Example

A pipeline needs to keep adjacent readings distinct.

| Input | Stored DOUBLE |
| --- | --- |
| 16,777,216 | 16,777,216 |
| 16,777,217 | 16,777,217 |

<!-- qrh:connections:start -->
## Connections

- **Compare with →** [INT64](int64.md)

  DOUBLE represents fractions approximately. INT64 preserves exact whole numbers within its signed range. Use INT64 if the input is a count or can be expressed in whole units.

  [Released FLOAT and DOUBLE validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1167-L1193) · [Released integer write validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1138-L1165)

- **Compare with →** [FLOAT](float.md)

  DOUBLE keeps more precision than FLOAT. Both use binary floating point. Choose the precision before writing data that needs to stay distinguishable.

  [Released FLOAT and DOUBLE validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1167-L1193)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Released integer write validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1138-L1165)
- [Boolean and number guide](https://milvus.io/docs/number.md)
- [Released type identifiers](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/field.go#L168-L215)
- [Released FLOAT and DOUBLE validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1167-L1193)
- [Released finite-number validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/float_util.go#L51-L80)
- [Released Insert validation options](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_insert.go#L337-L345)
<!-- qrh:sources:end -->
