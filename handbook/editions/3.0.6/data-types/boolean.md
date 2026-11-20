---
id: "boolean"
parent: "data-types"
kind: "leaf"
title: "BOOL"
summary: "Stores a true or false value."
edition: "3.0.6"
aliases: ["boolean", "bool", "true false", "flag", "boolean field"]
applicability: "A scalar flag or an ARRAY element. A nullable field also allows null."
review: {"status": "reviewed against sources", "date": "2026-11-20"}
sources: ["numeric-guide", "types-enum", "type-array-elements", "type-boolean-query"]
relationships:
  - id: "boolean-filters-query"
    predicate: "filterable_by"
    target: "query"
    explanation: "A Boolean field can be tested in a scalar Query condition."
    condition: "Use a Boolean comparison against the declared field."
    scope: "Scalar predicates."
    evidence: ["type-boolean-query"]
---

<!-- qrh:intro:start -->
# BOOL

Released 3.0.6

Stores a true or false value.
<!-- qrh:intro:end -->

## Limits

- **Values.** Use a Boolean for a two-state flag. Set `nullable` if missing has a separate meaning. A null value differs from false.
- **Filtering.** Query can compare the field with a Boolean value. Use consistent Boolean typing at ingestion.

## Example

A catalog exposes an optional flag for whether a product is on sale.

| Flag | Meaning |
| --- | --- |
| True | On sale |
| False | Confirmed off sale |
| Null | No value for that product |

<!-- qrh:connections:start -->
## Connections

- **Can filter with →** [Query](../operations/query.md)

  A Boolean field can be tested in a scalar Query condition. Use a Boolean comparison against the declared field.

  [Released Boolean Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L1663-L1705)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-20.

- [Boolean and number guide](https://milvus.io/docs/number.md)
- [Released type identifiers](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/field.go#L168-L215)
- [Released ARRAY element types](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/field_schema.go#L108-L130)
- [Released Boolean Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L1663-L1705)
<!-- qrh:sources:end -->
