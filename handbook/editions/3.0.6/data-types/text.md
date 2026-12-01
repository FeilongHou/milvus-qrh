---
id: "text"
parent: "data-types"
kind: "leaf"
title: "TEXT"
summary: "Stores long source text that can be returned or analyzed for retrieval."
edition: "3.0.6"
aliases: ["long text", "large text", "document body", "text LOB", "long string"]
applicability: "A managed collection with Storage V3 enabled through common.storage.useLoonFFI."
decision:
  question: Can I use TEXT for a category I filter by exact value?
  answer: Use [VARCHAR](varchar.md) for an exact category filter. TEXT requires Storage V3 in this release.
    For word matching, enable the analyzer and match support, then use `TEXT_MATCH` in
    [Query](../operations/query.md).
  evidence:
    - type-text-storage
    - type-text-filter
    - type-text-match
    - type-varchar-schema
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [type-varchar-schema, "text-guide", "type-text-storage", "type-storage-config", "type-varchar-write", "type-text-large", "type-text-filter", "type-text-index", "type-text-match", "type-text-bm25", "type-text-backfill"]
relationships:
  - id: "text-compares-varchar"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "compare_with"
    target: "varchar"
    explanation: "TEXT stores long content. VARCHAR has a required byte limit and supports scalar filtering and primary keys."
    condition: "Use field purpose and filtering needs to choose the type."
    scope: "String fields in a managed collection."
    evidence: ["type-varchar-write", "type-text-filter", "type-primary-types"]
  - id: "text-filters-query"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "filterable_by"
    target: "query"
    explanation: "Query can filter the field with TEXT_MATCH when match support is enabled."
    condition: "Enable enable_analyzer and enable_match for the field."
    scope: "Analyzed-term filtering."
    evidence: ["type-text-match", "type-text-filter"]
  - id: "text-produces-sparse"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "produces"
    target: "sparse-vector"
    explanation: "BM25 transforms source text into a sparse field for ranked full-text search."
    condition: "Declare the BM25 function and its sparse output at collection creation when the input is TEXT."
    scope: "BM25 on TEXT."
    evidence: ["type-text-bm25", "type-text-backfill"]
---

<!-- qrh:intro:start -->
# TEXT

Released 3.0.6

Stores long source text that can be returned or analyzed for retrieval.

## Can I use TEXT for a category I filter by exact value?

Use [VARCHAR](varchar.md) for an exact category filter. TEXT requires Storage V3 in this release. For word matching, enable the analyzer and match support, then use `TEXT_MATCH` in [Query](../operations/query.md).

[Released TEXT storage requirement](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L100-L105) · [Released TEXT filter guard](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/parser/planparserv2/parser_visitor.go#L101-L114) · [Released TEXT_MATCH setup test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_text_lob.py#L2295-L2327) · [Released max_length schema validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L287-L316)
<!-- qrh:intro:end -->

## Limits

- **Storage.** Requires Storage V3 through `common.storage.useLoonFFI`, which defaults to false in the release configuration. The field needs no `max_length`. The tagged tests cover a 10 MiB value through flush and reload.
- **Filtering.** General scalar comparisons and user-created scalar indexes are unavailable. Use `TEXT_MATCH` with `enable_analyzer` and `enable_match`.
- **Ranking.** Create BM25 with the collection if it takes TEXT as input. Adding BM25 or MinHash later with a TEXT input is rejected because existing segments cannot be backfilled.

## Example

An article has a short category and a long body.

| Field | How it is used |
| --- | --- |
| Category as VARCHAR | Filter by exact category |
| Body as TEXT | Return the body or use match-enabled term filtering |
| BM25 output as SPARSE_FLOAT_VECTOR | Rank matches by term relevance |

<!-- qrh:connections:start -->
## Connections

- **Compare with →** [VARCHAR](varchar.md)

  TEXT stores long content. VARCHAR has a required byte limit and supports scalar filtering and primary keys. Use field purpose and filtering needs to choose the type.

  [Released VARCHAR length check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1020-L1056) · [Released TEXT filter guard](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/parser/planparserv2/parser_visitor.go#L101-L114) · [Released primary key type check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L786)

- **Can filter with →** [Query](../operations/query.md)

  Query can filter the field with TEXT_MATCH when match support is enabled. Enable enable_analyzer and enable_match for the field.

  [Released TEXT_MATCH setup test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_text_lob.py#L2295-L2327) · [Released TEXT filter guard](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/parser/planparserv2/parser_visitor.go#L101-L114)

- **Can produce →** [SPARSE_FLOAT_VECTOR](sparse-vector.md)

  BM25 transforms source text into a sparse field for ranked full-text search. Declare the BM25 function and its sparse output at collection creation when the input is TEXT.

  [Released TEXT to BM25 test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_text_lob.py#L1033-L1085) · [Released TEXT function backfill restriction](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L142-L162)

- **Can supply input to →** [BM25 function](../indexes-retrieval/bm25-function.md)

  BM25 can use a TEXT source when the function is declared at collection creation. Adding the function later with a TEXT input fails the backfill check.

  [BM25 input and output validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/function/validator/validator.go#L149-L186) · [Released TEXT to BM25 test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_text_lob.py#L1033-L1085) · [Released TEXT function backfill restriction](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L142-L162)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Released max_length schema validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L287-L316)
- [TEXT guide](https://milvus.io/docs/text.md)
- [Released TEXT storage requirement](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L100-L105)
- [Released storage defaults](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/configs/milvus.yaml#L1228-L1238)
- [Released VARCHAR length check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1020-L1056)
- [Released 10 MiB TEXT round-trip test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_text_lob.py#L1680-L1705)
- [Released TEXT filter guard](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/parser/planparserv2/parser_visitor.go#L101-L114)
- [Released TEXT scalar index rejection](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_index.go#L174-L180)
- [Released TEXT_MATCH setup test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_text_lob.py#L2295-L2327)
- [Released TEXT to BM25 test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_text_lob.py#L1033-L1085)
- [Released TEXT function backfill restriction](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L142-L162)
<!-- qrh:sources:end -->
