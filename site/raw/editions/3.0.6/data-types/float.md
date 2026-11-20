---
id: "float"
parent: "data-types"
kind: "leaf"
title: "FLOAT"
summary: "Stores one 32-bit floating-point number."
edition: "3.0.6"
aliases: ["float32", "single precision", "fp32", "scalar float"]
applicability: "An approximate scalar numeric field or ARRAY element."
review: {"status": "reviewed against sources", "date": "2026-11-20"}
sources: ["numeric-guide", "types-enum", "type-float-width", "type-float-finite", "type-write-checks"]
relationships:
  - id: "float-compares-double"
    predicate: "compare_with"
    target: "double"
    explanation: "DOUBLE keeps more precision than FLOAT. Both use binary floating point."
    condition: "Choose the precision before writing data that needs to stay distinguishable."
    scope: "Scalar numeric fields."
    evidence: ["type-float-width"]
---

<!-- qrh:intro:start -->
# FLOAT

Released 3.0.6

Stores one 32-bit floating-point number.
<!-- qrh:intro:end -->

## Limits

- **Precision.** FLOAT stores binary32. Adjacent decimal or integer inputs can round to the same value. Prefer a scaled integer for amounts that require exact decimal units.
- **Special values.** Insert rejects NaN and infinity. Nullable fields can represent missing data.

## Example

A telemetry feed sends large whole-number readings.

| Input | Stored FLOAT |
| --- | --- |
| 16,777,216 | 16,777,216 |
| 16,777,217 | Rounds to 16,777,216 |

<!-- qrh:connections:start -->
## Connections

- **Compare with →** [DOUBLE](double.md)

  DOUBLE keeps more precision than FLOAT. Both use binary floating point. Choose the precision before writing data that needs to stay distinguishable.

  [Released FLOAT and DOUBLE validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1167-L1193)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-20.

- [Boolean and number guide](https://milvus.io/docs/number.md)
- [Released type identifiers](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/field.go#L168-L215)
- [Released FLOAT and DOUBLE validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1167-L1193)
- [Released finite-number validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/float_util.go#L51-L80)
- [Released Insert validation options](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_insert.go#L337-L345)
<!-- qrh:sources:end -->
