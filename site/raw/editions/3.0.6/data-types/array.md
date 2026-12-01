---
id: "array"
parent: "data-types"
kind: "leaf"
title: "ARRAY"
summary: "Stores an ordered list of values of one declared scalar type."
edition: "3.0.6"
aliases: ["array field", "list field", "scalar array", "max_capacity", "array of int", "array of strings"]
applicability: "A field with element_type and max_capacity. VARCHAR elements also require max_length."
decision:
  question: Can a row hold more items than the declared capacity?
  answer: A row may hold zero through `max_capacity` items of one scalar type. A fourth tag exceeds a
    capacity of three. To keep a label and an embedding together for each item, use
    [StructArray](struct-array.md).
  evidence:
    - type-array-capacity
    - type-array-write
    - type-array-elements
    - type-struct-schema
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [type-struct-schema, "array-guide", "type-array-elements", "type-array-capacity", "type-array-config", "type-array-nesting", "type-array-write", "type-array-filter"]
relationships:
  - id: "array-filters-search"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "filterable_by"
    target: "search"
    explanation: "ARRAY_CONTAINS can restrict the candidates for a vector search."
    condition: "The filter tests a value of the array element type."
    scope: "Search scalar filtering."
    evidence: ["type-array-elements", "type-array-filter"]
---

<!-- qrh:intro:start -->
# ARRAY

Released 3.0.6

Stores an ordered list of values of one declared scalar type.

## Can a row hold more items than the declared capacity?

A row may hold zero through `max_capacity` items of one scalar type. A fourth tag exceeds a capacity of three. To keep a label and an embedding together for each item, use [StructArray](struct-array.md).

[Released capacity validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L319-L342) · [Released ARRAY write length check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1818-L1849) · [Released ARRAY element types](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/field_schema.go#L108-L130) · [Released StructArray schema validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L628-L673)
<!-- qrh:intro:end -->

## Limits

- **Element type.** Choose BOOL, INT8, INT16, INT32, INT64, FLOAT, DOUBLE or VARCHAR as `element_type`. For VARCHAR, also set `max_length` per string in bytes.
- **Capacity.** Set `max_capacity` per row. The allowed range starts at 1 and ends at `proxy.maxArrayCapacity`, which defaults to 4,096. Empty arrays are valid.
- **Nesting and nulls.** A top-level ARRAY can be nullable as a whole. Nested arrays and `element_nullable` are restricted to StructArray subfields.

## Example

A product stores up to three category tags.

| Value | Result |
| --- | --- |
| Two text tags | Fits a VARCHAR ARRAY with capacity three |
| Four tags | Exceeds capacity |
| A numeric value among the tags | Violates the declared element type |

<!-- qrh:connections:start -->
## Connections

- **Can filter with →** [Search](../operations/search.md)

  ARRAY_CONTAINS can restrict the candidates for a vector search. The filter tests a value of the array element type.

  [Released ARRAY element types](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/field_schema.go#L108-L130) · [Released ARRAY filter test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_array.py#L93-L113)

- **Can supply elements to →** [StructArray](struct-array.md)

  A StructArray can store a scalar list inside each struct element. Specify the inner capacity and use a supported scalar leaf type.

  [Released StructArray schema validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L628-L673) · [Released ARRAY element types](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/field_schema.go#L108-L130)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Released StructArray schema validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L628-L673)
- [ARRAY guide](https://milvus.io/docs/array_data_type.md)
- [Released ARRAY element types](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/field_schema.go#L108-L130)
- [Released capacity validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L319-L342)
- [Released capacity default](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/configs/milvus.yaml#L447-L452)
- [Released nesting and element-null rules](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L462-L499)
- [Released ARRAY write length check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1818-L1849)
- [Released ARRAY filter test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_array.py#L93-L113)
<!-- qrh:sources:end -->
