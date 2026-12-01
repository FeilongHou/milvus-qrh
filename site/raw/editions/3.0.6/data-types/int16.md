---
id: "int16"
parent: "data-types"
kind: "leaf"
title: "INT16"
summary: "Stores one signed integer from −32,768 to 32,767."
edition: "3.0.6"
aliases: ["16-bit integer", "short integer", "smallint"]
applicability: "A scalar field or an ARRAY element with a signed 16-bit range."
decision:
  question: Will 40,000 fit in this field?
  answer: 40,000 exceeds the INT16 maximum of 32,767 and fails write validation. Use [INT32](int32.md) if
    readings can grow that large.
  evidence:
    - type-integer-width
    - type-write-checks
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: ["numeric-guide", "types-enum", "type-integer-width", "type-write-checks", "type-primary-types"]
relationships:
  - id: "int16-compares-int32"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "compare_with"
    target: "int32"
    explanation: "INT32 accommodates signed integer values above 32,767 or below −32,768."
    condition: "Choose a wider type if a counter or reading can leave the INT16 range."
    scope: "Scalar integers."
    evidence: ["type-integer-width", "types-enum"]
---

<!-- qrh:intro:start -->
# INT16

Released 3.0.6

Stores one signed integer from −32,768 to 32,767.

## Will 40,000 fit in this field?

40,000 exceeds the INT16 maximum of 32,767 and fails write validation. Use [INT32](int32.md) if readings can grow that large.

[Released integer write validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1138-L1165) · [Released Insert validation options](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_insert.go#L337-L345)
<!-- qrh:intro:end -->

## Limits

- **Range.** Insert validates the signed 16-bit range. Values outside it fail the write.
- **Field role.** Use it for bounded numeric attributes and counters. Use INT64 or VARCHAR for a primary field.

## Example

An instrument writes a signed reading.

| Reading | Result |
| --- | --- |
| 32,767 | Fits INT16 |
| 32,768 | Use a wider integer field |

<!-- qrh:connections:start -->
## Connections

- **Compare with →** [INT32](int32.md)

  INT32 accommodates signed integer values above 32,767 or below −32,768. Choose a wider type if a counter or reading can leave the INT16 range.

  [Released integer write validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1138-L1165) · [Released type identifiers](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/field.go#L168-L215)

- **Compare with →** [INT8](int8.md)

  INT8 and INT16 both hold signed whole numbers. INT16 has a wider range. Choose a width that covers the application’s minimum and maximum values.

  [Released integer write validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1138-L1165) · [Released Insert validation options](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_insert.go#L337-L345)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Boolean and number guide](https://milvus.io/docs/number.md)
- [Released type identifiers](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/field.go#L168-L215)
- [Released integer write validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1138-L1165)
- [Released Insert validation options](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_insert.go#L337-L345)
- [Released primary key type check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L786)
<!-- qrh:sources:end -->
