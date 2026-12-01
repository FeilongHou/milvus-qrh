---
id: "json"
parent: "data-types"
kind: "leaf"
title: "JSON"
summary: "Stores a document whose keys and value types can vary by row."
edition: "3.0.6"
aliases: ["json field", "document field", "json path", "metadata document", "semi structured"]
applicability: "A declared JSON field. Path filters evaluate the stored document."
decision:
  question: Does a missing list of tags count as an empty list?
  answer: An empty array matches a length-of-zero test. A missing path or a scalar at that path makes the
    test unknown, so [Query](../operations/query.md) excludes the row. Store an empty array when zero tags
    is the intended meaning.
  evidence:
    - type-json-path
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: ["json-guide", "types-enum", "type-json-write", "type-json-config", "type-json-path"]
relationships:
  - id: "json-path-filters-query"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "filterable_by"
    target: "query"
    explanation: "Query can test JSON paths, and a missing or inapplicable path can evaluate to unknown."
    condition: "The predicate requires a specific value shape, such as an array for its length."
    scope: "JSON predicates."
    evidence: ["type-json-path"]
---

<!-- qrh:intro:start -->
# JSON

Released 3.0.6

Stores a document whose keys and value types can vary by row.

## Does a missing list of tags count as an empty list?

An empty array matches a length-of-zero test. A missing path or a scalar at that path makes the test unknown, so [Query](../operations/query.md) excludes the row. Store an empty array when zero tags is the intended meaning.

[Released JSON path filtering test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/expressions/test_milvus_client_json_filtering.py#L216-L247)
<!-- qrh:intro:end -->

## Limits

- **Write size.** Each non-null input must be a valid UTF-8 JSON document. `common.JSONMaxLength` defaults to 65,536 bytes per row.
- **Path types.** Use consistent value types at frequently used paths. Missing or inapplicable paths can evaluate to unknown in a predicate.
- **Storage and indexing.** JSON path indexes specify how a path is cast. JSON shredding is a storage optimization for JSON fields.

## Example

A metadata document may store an array of tags.

| Stored document | When filtering for zero tags |
| --- | --- |
| Tag path holds an empty array | The length test matches |
| Tag path is missing or contains a scalar | The length test is unknown |

<!-- qrh:connections:start -->
## Connections

- **Can filter with →** [Query](../operations/query.md)

  Query can test JSON paths, and a missing or inapplicable path can evaluate to unknown. The predicate requires a specific value shape, such as an array for its length.

  [Released JSON path filtering test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/expressions/test_milvus_client_json_filtering.py#L216-L247)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [JSON guide](https://milvus.io/docs/json-field-overview.md)
- [Released type identifiers](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/field.go#L168-L215)
- [Released JSON document validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1092-L1135)
- [Released JSON size limit setting](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/component_param.go#L1228-L1233)
- [Released JSON path filtering test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/expressions/test_milvus_client_json_filtering.py#L216-L247)
<!-- qrh:sources:end -->
