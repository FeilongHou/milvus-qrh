---
id: "int64"
parent: "data-types"
kind: "leaf"
title: "INT64"
summary: "Stores a signed 64-bit integer and can serve as a primary key."
edition: "3.0.6"
aliases: ["64-bit integer", "long integer", "bigint", "numeric id"]
applicability: "A scalar field, an ARRAY element or the integer primary field of a managed collection."
decision:
  question: Can I use numeric IDs without losing their identity?
  answer: A numeric [primary key](../collections-schema/identity/primary-key.md) accepts signed INT64
    values. Preserve all 64 bits through the client. If leading zeroes carry meaning, choose a VARCHAR
    primary field so that “0042” and “42” stay distinct.
  evidence:
    - type-integer-width
    - type-primary-types
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: ["numeric-guide", "types-enum", "type-integer-width", "type-primary-types"]
relationships:
  - id: "int64-eligible-primary-key"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "eligible_key_type"
    target: "primary-key"
    explanation: "INT64 is the signed integer type eligible for the primary field."
    condition: "Declare it as the one primary field. AutoID can generate the key when enabled."
    scope: "Managed collections."
    evidence: ["type-primary-types"]
---

<!-- qrh:intro:start -->
# INT64

Released 3.0.6

Stores a signed 64-bit integer and can serve as a primary key.

## Can I use numeric IDs without losing their identity?

A numeric [primary key](../collections-schema/identity/primary-key.md) accepts signed INT64 values. Preserve all 64 bits through the client. If leading zeroes carry meaning, choose a VARCHAR primary field so that “0042” and “42” stay distinct.

[Released integer write validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1138-L1165) · [Released primary key type check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L786)
<!-- qrh:intro:end -->

## Limits

- **Range.** The signed range is −9,223,372,036,854,775,808 through 9,223,372,036,854,775,807. Preserve the full value through your client and transport.
- **Identity.** Use INT64 for signed numeric IDs. Use VARCHAR when keys need to retain formatting such as leading zeroes.
- **Time.** An INT64 can hold a numeric timestamp supplied by the application. Choose TIMESTAMPTZ when the field needs Milvus time-zone handling or entity expiry.

## Example

A catalog imports an external identifier.

| Source value | Field choice |
| --- | --- |
| Numeric ID 3,000,000,000 | INT64 preserves the whole number |
| An ID whose leading zeroes matter | VARCHAR preserves the original spelling |

<!-- qrh:connections:start -->
## Connections

- **Can serve as →** [Primary key](../collections-schema/identity/primary-key.md)

  INT64 is the signed integer type eligible for the primary field. Declare it as the one primary field. AutoID can generate the key when enabled.

  [Released primary key type check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L786)

- **Compare with →** [DOUBLE](double.md)

  DOUBLE represents fractions approximately. INT64 preserves exact whole numbers within its signed range. Use INT64 if the input is a count or can be expressed in whole units.

  [Released FLOAT and DOUBLE validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1167-L1193) · [Released integer write validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1138-L1165)

- **Compare with →** [INT32](int32.md)

  INT64 has the wider signed range and can serve as a primary key. Use INT64 when the application needs a larger signed range or a numeric key.

  [Released integer write validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1138-L1165) · [Released primary key type check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L786)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Boolean and number guide](https://milvus.io/docs/number.md)
- [Released type identifiers](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/field.go#L168-L215)
- [Released integer write validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1138-L1165)
- [Released primary key type check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L786)
<!-- qrh:sources:end -->
