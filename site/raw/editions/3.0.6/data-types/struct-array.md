---
id: "struct-array"
parent: "data-types"
kind: "leaf"
title: "StructArray"
summary: "Stores an ordered list of records with the same declared subfields."
edition: "3.0.6"
aliases: ["struct array", "array of structs", "array of records", "ARRAY_OF_STRUCT", "ARRAY_OF_VECTOR", "embedding list", "nested array", "nested scalar list"]
applicability: "An ARRAY whose element type is STRUCT, with a declared struct_schema and max_capacity."
decision:
  question: Can a chunk omit its embedding?
  answer: A chunk may omit a subfield only when that subfield allows null elements. A nullable parent allows
    the whole chunk list to be null. Element-nullable subfields also prevent [snapshot-sourced
    import](../data-lifecycle/snapshot.md) into that target in 3.0.6.
  evidence:
    - struct-import-guard
    - struct-native-list
    - struct-import-test
    - type-struct-omission
    - type-struct-shape
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [struct-import-guard, struct-native-list, struct-import-test, "struct-array-guide", "struct-array-limits-guide", "type-struct-schema", "type-struct-shape", "type-struct-omission", "type-struct-storage", "type-struct-external", "type-struct-element-search"]
relationships:
  - id: "struct-array-can-use-array"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "uses_for_elements"
    target: "array"
    explanation: "A StructArray can store a scalar list inside each struct element."
    condition: "Specify the inner capacity and use a supported scalar leaf type."
    scope: "One extra array level inside a struct."
    evidence: ["type-struct-schema", "type-array-elements"]
  - id: struct-array-limits-snapshot-import
    predicate: limits_snapshot_import
    target: snapshot
    explanation: Snapshot-sourced import checks the target StructArray schema before accepting the job.
    condition: A nested scalar array or an element-nullable subfield in the target prevents this import.
    scope: Bulk Import into an existing collection in 3.0.6.
    evidence:
      - struct-import-guard
      - struct-native-list
      - struct-import-test
    review:
      status: reviewed against sources
      date: 2026-11-30
      revision: 63100f8f5b4b675a12fe78fc9673b005ee318731
---

<!-- qrh:intro:start -->
# StructArray

Released 3.0.6

Stores an ordered list of records with the same declared subfields.

## Can a chunk omit its embedding?

A chunk may omit a subfield only when that subfield allows null elements. A nullable parent allows the whole chunk list to be null. Element-nullable subfields also prevent [snapshot-sourced import](../data-lifecycle/snapshot.md) into that target in 3.0.6.

[Released snapshot import schema check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/util.go#L31-L69) · [Released element and nested array layout check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/field_schema.go#L247-L261) · [Released StructArray import rejection test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_import_test.go#L723-L775) · [Released StructArray subfield filling](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/struct_subfield_fill.go#L45-L117) · [Released StructArray capacity and parent null rules](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L685-L763)
<!-- qrh:intro:end -->

## Limits

- **Shape.** Declare ARRAY with `element_type` set to STRUCT. Set `struct_schema` and `max_capacity`. Every record follows the same subfield schema. All subfields share the parent capacity. Nested structs and sparse-vector subfields are unavailable.
- **Null scope.** Parent `nullable` allows a null array, distinct from an empty array. A struct element must be a record. Element-nullable subfields can be omitted within that record.
- **Nested lists.** A struct may contain one extra scalar ARRAY level with its own `max_capacity`. Use Storage V2 for nested or element-nullable subfields. External collections reject these modes. Storage V3 also rejects their native list layout when `common.storage.enableGrowingSourceFlush` is active.
- **Search.** Use indexed vector subfields for element-level search. Element-nullable vector subfields use regular vector metrics. EmbeddingList search requires a compatible index and non-element-nullable vectors.
- **Bulk import.** A target with nested scalar arrays or element-nullable subfields rejects snapshot-sourced and binlog backup imports. Top-level nullability alone does not trigger this check. [Released import validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/util.go#L31-L69) · [Released array layout check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/field_schema.go#L247-L261)

## Example

Each article row contains a list of chunks. Each chunk keeps its text label and embedding together.

| Value | Meaning |
| --- | --- |
| Null chunks | No value for a nullable StructArray |
| Empty chunk list | An array value with zero records |
| Two chunk records | Two separately addressable embeddings with their own subfields |

<!-- qrh:connections:start -->
## Connections

- **Can use for elements →** [ARRAY](array.md)

  A StructArray can store a scalar list inside each struct element. Specify the inner capacity and use a supported scalar leaf type.

  [Released StructArray schema validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L628-L673) · [Released ARRAY element types](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/field_schema.go#L108-L130)

- **Can block import from →** [Snapshot](../data-lifecycle/snapshot.md)

  Snapshot-sourced import checks the target StructArray schema before accepting the job. A nested scalar array or an element-nullable subfield in the target prevents this import.

  [Released snapshot import schema check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/util.go#L31-L69) · [Released element and nested array layout check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/field_schema.go#L247-L261) · [Released StructArray import rejection test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_import_test.go#L723-L775)

- **Mutually exclusive with →** [External collection](../collections-schema/external-collection.md)

  Milvus 3.0.6 rejects StructArray fields in an external schema. From 3.0.7, a milvus-table snapshot can expose selected children of a mapped source struct.

  [External schema and primary key restrictions](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L2716-L2783) · [Snapshot-backed external collections](https://milvus.io/docs/snapshot-use-cases.md#data-processing-with-external-collections)

- **Can supply input to →** [Import](../operations/bulk-import.md)

  JSON, CSV and Parquet can carry nested StructArray records. NumPy field files cannot supply struct values. Choose a file format that can represent the struct and its subfields.

  [NumPy field filenames and StructArray restrictions](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/numpy/util.go#L71-L111) · [Released snapshot import schema check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/util.go#L31-L69) · [Preparing files for Milvus](https://milvus.io/docs/prepare-source-data.md)

- **Searchable by →** [Search](../operations/search.md)

  Search can rank the vector subfield at the struct-element level and return the element offset. Address the indexed vector subfield and use a compatible query and metric.

  [Released StructArray schema validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L628-L673) · [Released StructArray element Search test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_struct_array_nullable.py#L4140-L4176)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Released snapshot import schema check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/util.go#L31-L69)
- [Released element and nested array layout check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/field_schema.go#L247-L261)
- [Released StructArray import rejection test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_import_test.go#L723-L775)
- [StructArray overview](https://milvus.io/docs/array-of-structs.md)
- [StructArray limits](https://milvus.io/docs/structarray-limits.md)
- [Released StructArray schema validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L628-L673)
- [Released StructArray capacity and parent null rules](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L685-L763)
- [Released StructArray subfield filling](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/struct_subfield_fill.go#L45-L117)
- [Released StructArray storage guard](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L443-L459)
- [Released external collection restrictions](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L3254-L3271)
- [Released StructArray element Search test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_struct_array_nullable.py#L4140-L4176)
<!-- qrh:sources:end -->
