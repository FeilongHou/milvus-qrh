---
id: "int8"
parent: "data-types"
kind: "leaf"
title: "INT8"
summary: "Stores one signed integer from −128 to 127."
edition: "3.0.6"
aliases: ["8-bit integer", "byte integer", "signed byte", "8 bit number"]
applicability: "A scalar field or an ARRAY element whose full range fits signed eight bits."
decision:
  question: Can I store an unsigned byte from 0 to 255?
  answer: INT8 ends at 127. A value of 128 fails write validation. Choose [INT16](int16.md) if the source
    can produce values through 255.
  evidence:
    - type-integer-width
    - type-write-checks
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: ["numeric-guide", "types-enum", "type-integer-width", "type-write-checks", "type-primary-types", "type-array-elements"]
relationships:
  - id: "int8-compares-int16"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "compare_with"
    target: "int16"
    explanation: "INT8 and INT16 both hold signed whole numbers. INT16 has a wider range."
    condition: "Choose a width that covers the application’s minimum and maximum values."
    scope: "Scalar integers."
    evidence: ["type-integer-width", "type-write-checks"]
  - id: "int8-compares-int8-vector"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "compare_with"
    target: "int8-vector"
    explanation: "INT8 holds one value. INT8_VECTOR holds a fixed-length vector of signed bytes."
    condition: "Choose the scalar type for one number and the vector type for similarity search."
    scope: "Field declarations."
    evidence: ["type-integer-width", "type-int8-vector"]
---

<!-- qrh:intro:start -->
# INT8

Released 3.0.6

Stores one signed integer from −128 to 127.

## Can I store an unsigned byte from 0 to 255?

INT8 ends at 127. A value of 128 fails write validation. Choose [INT16](int16.md) if the source can produce values through 255.

[Released integer write validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1138-L1165) · [Released Insert validation options](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_insert.go#L337-L345)
<!-- qrh:intro:end -->

## Limits

- **Range.** Insert validates the signed range −128 to 127. Unsigned values up to 255 need a wider type.
- **Use.** Use an INT8 field for a bounded number or code. A signed-byte embedding uses `INT8_VECTOR` and has a `dim`.
- **Identity.** Managed collection primary fields use INT64 or VARCHAR.

## Example

An application stores a numeric category code.

| Code | Result |
| --- | --- |
| 127 | Fits INT8 |
| 128 | Exceeds INT8. INT16 can store it |

<!-- qrh:connections:start -->
## Connections

- **Compare with →** [INT16](int16.md)

  INT8 and INT16 both hold signed whole numbers. INT16 has a wider range. Choose a width that covers the application’s minimum and maximum values.

  [Released integer write validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1138-L1165) · [Released Insert validation options](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_insert.go#L337-L345)

- **Compare with →** [INT8_VECTOR](int8-vector.md)

  INT8 holds one value. INT8_VECTOR holds a fixed-length vector of signed bytes. Choose the scalar type for one number and the vector type for similarity search.

  [Released integer write validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1138-L1165) · [Released signed-byte vector representation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/vectors.go#L135-L151)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Boolean and number guide](https://milvus.io/docs/number.md)
- [Released type identifiers](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/field.go#L168-L215)
- [Released integer write validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1138-L1165)
- [Released Insert validation options](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_insert.go#L337-L345)
- [Released primary key type check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L786)
- [Released ARRAY element types](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/field_schema.go#L108-L130)
<!-- qrh:sources:end -->
