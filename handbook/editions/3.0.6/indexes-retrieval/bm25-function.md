---
id: bm25-function
parent: indexes-retrieval
kind: leaf
title: BM25 function
summary: Ranks documents by the terms they share with a text query. Milvus analyzes the text and builds the sparse representation locally.
edition: "3.0.6"
aliases: [BM25, full-text search, lexical search, schema functions, functions, FunctionType.BM25]
applicability: Ranked keyword retrieval on an analyzed VARCHAR or TEXT field in a managed collection.
decision:
  question: Which field do I write, and which field do I search?
  answer: Insert document text into the source field. For [Search](../operations/search.md), send plain query text and target the function’s sparse output field. To display a hit, request its original text.
  evidence: [bm25-schema-io, type-text-bm25, bm25-return-output, bm25-write-output]
review: {status: reviewed against sources, date: "2026-12-01", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [bm25-guide, full-text-guide, bm25-schema-io, schema-function-fields, bm25-write-output, bm25-return-output, bm25-index-params, bm25-index-origin, function-backfill-gates, type-text-bm25, type-text-backfill]
relationships:
  - id: bm25-function-search
    predicate: enables_text_search
    target: search
    explanation: Search analyzes the query text and ranks matches on the generated sparse field.
    condition: The request targets the BM25 output field with the BM25 metric.
    scope: Raw-text full-text search.
    evidence: [type-text-bm25, bm25-index-params]
    review: {status: reviewed against sources, date: "2026-12-01", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: bm25-function-insert
    predicate: reads_text_from
    target: insert
    explanation: Insert supplies the document text. Milvus computes the sparse output.
    condition: Writing a value directly to the BM25 output field is rejected.
    scope: Rows written to a collection with a BM25 schema function.
    evidence: [bm25-write-output, bm25-schema-io]
    review: {status: reviewed against sources, date: "2026-12-01", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: bm25-function-varchar
    predicate: uses_input_type
    target: varchar
    explanation: BM25 can tokenize a VARCHAR field and generate a searchable sparse vector.
    condition: The source field has enable_analyzer enabled.
    scope: One text input per BM25 function.
    evidence: [bm25-schema-io]
    review: {status: reviewed against sources, date: "2026-12-01", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: bm25-function-text
    predicate: uses_input_type
    target: text
    explanation: BM25 can use a TEXT source when the function is declared at collection creation.
    condition: Adding the function later with a TEXT input fails the backfill check.
    scope: Managed collections using TEXT in Milvus 3.0.6.
    evidence: [bm25-schema-io, type-text-bm25, type-text-backfill]
    review: {status: reviewed against sources, date: "2026-12-01", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: bm25-function-sparse-vector
    predicate: produces
    target: sparse-vector
    explanation: BM25 generates a sparse vector used internally for lexical ranking.
    condition: The schema declares one SPARSE_FLOAT_VECTOR output and the index uses the BM25 metric.
    scope: Function-generated sparse fields.
    evidence: [bm25-schema-io, bm25-index-params]
    review: {status: reviewed against sources, date: "2026-12-01", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: bm25-function-compaction
    predicate: backfilled_by
    target: compaction
    explanation: Compaction materializes the new output for existing sealed segments.
    condition: Adding BM25 to an existing collection with a VARCHAR input requires Storage V3 and both backfill-related compaction policies.
    scope: Adding a function after collection creation in 3.0.6.
    evidence: [function-backfill-gates, type-text-backfill]
    review: {status: reviewed against sources, date: "2026-12-01", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
---

<!-- qrh:intro:start -->
# BM25 function

Released 3.0.6

Ranks documents by the terms they share with a text query. Milvus analyzes the text and builds the sparse representation locally.

## Which field do I write, and which field do I search?

Insert document text into the source field. For [Search](../operations/search.md), send plain query text and target the function’s sparse output field. To display a hit, request its original text.

[BM25 input and output validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/function/validator/validator.go#L149-L186) · [Released TEXT to BM25 test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_text_lob.py#L1033-L1085) · [Generated-field retrieval check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L616-L628) · [BM25 generated-field write guard](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L4121-L4144)
<!-- qrh:intro:end -->

## Limits

- **One input and one output.** Enable `enable_analyzer` on one `VARCHAR` or `TEXT` field and declare one non-nullable `SPARSE_FLOAT_VECTOR` output. To rank title and body separately, give each input its own function and output field. [BM25 input and output validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/function/validator/validator.go#L149-L186) · [Schema function names, field ownership and cascade checks](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/function/validator/validator.go#L37-L99)
- **Generated vectors stay internal.** Inserting a value into the BM25 output field is rejected. Search can target it, but Search and Query cannot return its raw vector in `output_fields`. Request the document text or another readable field. [BM25 generated-field write guard](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L4121-L4144) · [Generated-field retrieval check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L616-L628)
- **The metric belongs to the output.** Use `BM25` for the sparse index and text search. An application-supplied sparse field cannot acquire BM25 behavior by selecting that metric. [BM25 index defaults and metric check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/indexparamcheck/index_params_validation.go#L78-L105) · [Sparse index metric and function check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_index.go#L451-L457)
- **Ranking depends on analyzed words.** Rare matching terms carry more weight. The index parameter `bm25_k1` controls how quickly repeated occurrences stop adding much weight (default 1.2). `bm25_b` controls document-length normalization (default 0.75). A synonym only contributes a match if the analyzer produces a shared term. [BM25 index defaults and metric check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/indexparamcheck/index_params_validation.go#L78-L105) · [How scoring works](https://milvus.io/docs/bm25-function.md)
- **Adding BM25 later.** For a `TEXT` input, declare the function at collection creation. Milvus rejects adding it afterward. For an existing `VARCHAR` input, adding the function requires `common.storage.useLoonFFI`, `dataCoord.compaction.bumpSchemaVersion.enabled` and `dataCoord.compaction.storageVersion.enabled`. Old sealed segments acquire the output through compaction. [TEXT backfill check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L134-L162) · [Storage and compaction requirements for adding a function](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L107-L132)

## Example

A support team wants to find tickets that mention “disk quota.” Its collection has an analyzed text field named `body` and a BM25 output named `body_sparse`.

| Operation | What the engineer supplies | What Milvus does |
| --- | --- | --- |
| Insert a ticket | “Upload failed because the disk quota was exceeded” in `body` | Analyzes the text and generates `body_sparse` |
| Search tickets | “disk quota” as the query, with `body_sparse` as the target | Ranks tickets using the matching terms |
| Display a hit | `body` in the requested output fields | Returns the original sentence alongside the hit’s ID and score |

## How schema functions fit

A collection schema function names its input fields and the output fields it computes. BM25 is the built-in choice for lexical retrieval. Model-based text embedding generates embeddings for similarity search. MinHash generates a binary signature for similarity by token-set overlap. Choose the function for the kind of match the application needs. [BM25](https://milvus.io/docs/bm25-function.md) · [Embedding functions](https://milvus.io/docs/embedding-function-overview.md) · [MinHash](https://milvus.io/docs/minhash-function.md)

Function names must be unique within a collection, and each output field has one producing function. The release rejects a schema that feeds one function’s output into another. Two independent functions can read the same source field when each accepts its type and has its own output. [Schema function names, field ownership and cascade checks](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/function/validator/validator.go#L37-L99)

<!-- qrh:connections:start -->
## Connections

- **Enables ranked retrieval with →** [Search](../operations/search.md)

  Search analyzes the query text and ranks matches on the generated sparse field. The request targets the BM25 output field with the BM25 metric.

  [Released TEXT to BM25 test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_text_lob.py#L1033-L1085) · [BM25 index defaults and metric check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/indexparamcheck/index_params_validation.go#L78-L105)

- **Receives text from →** [Insert](../operations/insert.md)

  Insert supplies the document text. Milvus computes the sparse output. Writing a value directly to the BM25 output field is rejected.

  [BM25 generated-field write guard](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L4121-L4144) · [BM25 input and output validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/function/validator/validator.go#L149-L186)

- **Accepts input of type →** [VARCHAR](../data-types/varchar.md)

  BM25 can tokenize a VARCHAR field and generate a searchable sparse vector. The source field has enable_analyzer enabled.

  [BM25 input and output validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/function/validator/validator.go#L149-L186)

- **Accepts input of type →** [TEXT](../data-types/text.md)

  BM25 can use a TEXT source when the function is declared at collection creation. Adding the function later with a TEXT input fails the backfill check.

  [BM25 input and output validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/function/validator/validator.go#L149-L186) · [Released TEXT to BM25 test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_text_lob.py#L1033-L1085) · [Released TEXT function backfill restriction](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L142-L162)

- **Can produce →** [SPARSE_FLOAT_VECTOR](../data-types/sparse-vector.md)

  BM25 generates a sparse vector used internally for lexical ranking. The schema declares one SPARSE_FLOAT_VECTOR output and the index uses the BM25 metric.

  [BM25 input and output validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/function/validator/validator.go#L149-L186) · [BM25 index defaults and metric check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/indexparamcheck/index_params_validation.go#L78-L105)

- **Backfilled by →** [Compaction](../data-lifecycle/compaction.md)

  Compaction materializes the new output for existing sealed segments. Adding BM25 to an existing collection with a VARCHAR input requires Storage V3 and both backfill-related compaction policies.

  [Storage and compaction requirements for adding a function](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L107-L132) · [Released TEXT function backfill restriction](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L142-L162)

- **Output can be indexed with →** [AUTOINDEX](autoindex.md)

  The generated sparse field selects the BM25 index configuration even if the request omits the metric. The schema declares that field as the output of a BM25 function.

  [Sparse index selection by metric and function](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/indexparamcheck/index_params_validation.go#L189-L205) · [BM25 index defaults and metric check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/indexparamcheck/index_params_validation.go#L78-L105) · [Sparse index metric and function check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_index.go#L451-L457)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-12-01.

- [BM25 function and lexical scoring](https://milvus.io/docs/bm25-function.md)
- [Full-text search guide](https://milvus.io/docs/full-text-search.md)
- [BM25 input and output validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/function/validator/validator.go#L149-L186)
- [Schema function names, field ownership and cascade checks](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/function/validator/validator.go#L37-L99)
- [BM25 generated-field write guard](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L4121-L4144)
- [Generated-field retrieval check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L616-L628)
- [BM25 index defaults and metric check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/indexparamcheck/index_params_validation.go#L78-L105)
- [Sparse index metric and function check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_index.go#L451-L457)
- [Storage and compaction requirements for adding a function](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L107-L132)
- [Released TEXT to BM25 test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_text_lob.py#L1033-L1085)
- [Released TEXT function backfill restriction](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L142-L162)
<!-- qrh:sources:end -->
