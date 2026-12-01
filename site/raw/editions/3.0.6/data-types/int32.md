---
id: "int32"
parent: "data-types"
kind: "leaf"
title: "INT32"
summary: "Stores a signed 32-bit integer."
edition: "3.0.6"
aliases: ["32-bit integer", "signed 32-bit", "integer field"]
applicability: "A scalar field or an ARRAY element with a signed 32-bit range."
decision:
  question: Can I store the full range of an unsigned 32-bit counter?
  answer: INT32 tops out at 2,147,483,647. Use [INT64](int64.md) for a counter that can reach 3,000,000,000,
    or for a managed collection’s numeric primary key.
  evidence:
    - types-enum
    - type-integer-width
    - type-primary-types
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: ["numeric-guide", "types-enum", "type-integer-width", "type-primary-types"]
relationships:
  - id: "int32-compares-int64"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "compare_with"
    target: "int64"
    explanation: "INT64 has the wider signed range and can serve as a primary key."
    condition: "Use INT64 when the application needs a larger signed range or a numeric key."
    scope: "Managed collection fields."
    evidence: ["type-integer-width", "type-primary-types"]
---

<!-- qrh:intro:start -->
# INT32

Released 3.0.6

Stores a signed 32-bit integer.

## Can I store the full range of an unsigned 32-bit counter?

INT32 tops out at 2,147,483,647. Use [INT64](int64.md) for a counter that can reach 3,000,000,000, or for a managed collection’s numeric primary key.

[Released type identifiers](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/field.go#L168-L215) · [Released integer write validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1138-L1165) · [Released primary key type check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L786)
<!-- qrh:intro:end -->

## Limits

- **Range.** The range is −2,147,483,648 through 2,147,483,647. Account for the source system’s unsigned values and counters that grow past the limit.
- **Field role.** Use INT32 for scalar values. A managed collection uses INT64 or VARCHAR for its primary field.

## Example

A source system exports an unsigned counter.

| Counter | Fits INT32? |
| --- | --- |
| 2,147,483,647 | Yes |
| 3,000,000,000 | Use INT64 |

<!-- qrh:connections:start -->
## Connections

- **Compare with →** [INT64](int64.md)

  INT64 has the wider signed range and can serve as a primary key. Use INT64 when the application needs a larger signed range or a numeric key.

  [Released integer write validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1138-L1165) · [Released primary key type check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L786)

- **Compare with →** [INT16](int16.md)

  INT32 accommodates signed integer values above 32,767 or below −32,768. Choose a wider type if a counter or reading can leave the INT16 range.

  [Released integer write validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1138-L1165) · [Released type identifiers](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/field.go#L168-L215)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Boolean and number guide](https://milvus.io/docs/number.md)
- [Released type identifiers](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/field.go#L168-L215)
- [Released integer write validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1138-L1165)
- [Released primary key type check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L786)
<!-- qrh:sources:end -->
