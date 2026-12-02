---
id: "insert"
parent: "operations"
kind: "leaf"
title: "Insert"
summary: "Adds new rows to a collection."
edition: "3.0.6"
aliases: ["add rows", "write entities", "append", "insert entities"]
applicability: "Managed collections accepting writes, including a collection that is unloaded."
decision:
  question: Will inserting the same product ID twice update it?
  answer: Standard Insert can leave two rows with the same application-supplied ID. Use [Upsert](upsert.md)
    to replace the row or update selected fields.
  evidence:
    - duplicate-pk
    - upsert-prep
    - upsert-partial-auto-id
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [upsert-prep, upsert-partial-auto-id, "insert-guide", "insert-auto-id", "insert-omissions", "duplicate-pk", "query-unloaded"]
relationships:
  - id: "insert-uses-primary-key"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "uses_key"
    target: "primary-key"
    explanation: "Each new row has a primary key."
    condition: "By default Milvus supplies it when AutoID is enabled."
    scope: "Managed collection Insert."
    evidence: ["insert-auto-id", "pk-validation"]
  - id: insert-compares-upsert
    predicate: compare_with
    target: upsert
    explanation: Standard Insert can append a second row with an existing key. Upsert uses the key to replace or
      merge row values.
    condition: Use an application-supplied key when comparing repeated writes for the same entity.
    scope: Writes to a managed collection.
    evidence:
      - duplicate-pk
      - upsert-prep
    review:
      status: reviewed against sources
      date: 2026-11-30
      revision: 63100f8f5b4b675a12fe78fc9673b005ee318731
  - id: insert-snapshot-capture
    predicate: captured_after_flush
    target: snapshot
    explanation: Recently inserted rows can still be waiting to reach storage when a snapshot starts.
    condition: Pause writes and wait for a flush to finish before taking a snapshot that must include the latest rows.
    scope: Collection capture in Milvus 3.0.6.
    evidence:
      - snapshot-capture
      - snapshot-capture-design
    review:
      status: reviewed against sources
      date: 2026-11-30
      revision: 63100f8f5b4b675a12fe78fc9673b005ee318731
---

<!-- qrh:intro:start -->
# Insert

Released 3.0.6

Adds new rows to a collection.

## Will inserting the same product ID twice update it?

Standard Insert can leave two rows with the same application-supplied ID. Use [Upsert](upsert.md) to replace the row or update selected fields.

[Released duplicate-key and deletion test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L6007-L6055) · [Released Upsert mode routing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L317-L373) · [Released partial AutoID merge test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert_test.go#L2874-L2929)
<!-- qrh:intro:end -->


## Limits

- **Existing keys.** Standard Insert appends another row if the key already exists. Use Upsert for changes to an entity.
- **Fields.** Supply required values of the declared types and dimensions. Nullable fields and defined defaults can allow omissions.
- **Load state.** Insert can write to an unloaded collection. Search and Query still need a loaded collection in 3.0.6.

## Example

A row for product 42 already exists.

| Write | Effect |
| --- | --- |
| Insert another row with key 42 | The collection can hold two rows with key 42 |
| Upsert a complete replacement | The new row replaces the older row or rows for that key |

<!-- qrh:connections:start -->
## Connections

- **Uses →** [Primary key](../collections-schema/identity/primary-key.md)

  Each new row has a primary key. By default Milvus supplies it when AutoID is enabled.

  [Released Insert AutoID test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_insert.py#L2014-L2051) · [Released primary-field validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L798)

- **Compare with →** [Upsert](upsert.md)

  Standard Insert can append a second row with an existing key. Upsert uses the key to replace or merge row values. Use an application-supplied key when comparing repeated writes for the same entity.

  [Released duplicate-key and deletion test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L6007-L6055) · [Released Upsert mode routing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L317-L373)

- **Captured after flush by →** [Snapshot](../data-lifecycle/snapshot.md)

  Recently inserted rows can still be waiting to reach storage when a snapshot starts. Pause writes and wait for a flush to finish before taking a snapshot that must include the latest rows.

  [Released capture boundary](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/handler.go#L759-L811) · [Released per-channel capture design](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/docs/design-docs/design_docs/20251114-snapshot_design.md#L37-L60)

- **Can supply text to →** [BM25 function](../indexes-retrieval/bm25-function.md)

  Insert supplies the document text. Milvus computes the sparse output. Writing a value directly to the BM25 output field is rejected.

  [BM25 generated-field write guard](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L4121-L4144) · [BM25 input and output validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/function/validator/validator.go#L149-L186)

- **Affects cache reuse in →** [Expression Cache](../indexes-retrieval/expression-result-cache.md)

  An append can increase the active row count on a growing segment. The earlier bitmap covers only the previous rows. Growing-segment expression caching is eligible in 3.0.6 memory mode.

  [Expression identity and segment eligibility](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/expression/ExprCacheHelper.h#L66-L118) · [Memory cache test with different row counts](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/core/src/exec/expression/ExprCacheTest.cpp#L1581-L1614)

- **Compare with →** [Import](bulk-import.md)

  Insert takes rows in the client request. Import reads prepared files from storage and returns a job ID to track. Choose the write path according to where the source rows already live.

  [Import job ID and progress details](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/distributed/proxy/httpserver/handler_v2.go#L4093-L4123) · [Milvus file import workflow](https://milvus.io/docs/import-data.md) · [Insert guide](https://milvus.io/docs/insert-update-delete.md)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Released Upsert mode routing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L317-L373)
- [Released partial AutoID merge test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert_test.go#L2874-L2929)
- [Insert guide](https://milvus.io/docs/insert-update-delete.md)
- [Released Insert AutoID test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_insert.py#L2014-L2051)
- [Released Insert default-value test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_insert.py#L2421-L2496)
- [Released duplicate-key and deletion test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L6007-L6055)
- [Released unloaded Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L4416-L4444)
<!-- qrh:sources:end -->
