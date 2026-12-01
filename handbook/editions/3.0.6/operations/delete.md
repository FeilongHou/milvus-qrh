---
id: "delete"
parent: "operations"
kind: "leaf"
title: "Delete"
summary: "Removes rows selected by primary keys or a filter."
edition: "3.0.6"
aliases: ["remove rows", "delete by id", "delete by filter", "expression delete"]
applicability: "Managed collections. General filters that read matching rows need the target loaded in 3.0.6."
decision:
  question: Must I load the collection before deleting rows?
  answer: A direct primary-key equality or membership delete can run unloaded. For a filter such as product
    status, [load the collection](../data-lifecycle/load-collection.md) first so Milvus can find the
    matching keys. A later [compaction](../data-lifecycle/compaction.md) can reclaim their storage.
  evidence:
    - delete-simple
    - delete-reads
    - compaction-filter
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: ["delete-guide", "delete-dispatch", "delete-simple", "delete-reads", "duplicate-pk", "compaction-filter"]
relationships:
  - id: "delete-uses-primary-key"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "uses_key"
    target: "primary-key"
    explanation: "Delete marks the matching keys for removal."
    condition: "A primary-key equality or membership filter can use the direct path."
    scope: "Released 3.0.6 managed collections."
    evidence: ["delete-simple"]
  - id: "delete-filter-requires-load"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "requires"
    target: "load-collection"
    explanation: "Delete reads the collection to identify keys for a general filter."
    condition: "Direct primary-key deletes can proceed without that read."
    scope: "Released 3.0.6 Delete."
    evidence: ["delete-dispatch", "delete-reads", "delete-simple"]
  - id: "delete-reclaimed-by-compaction"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "deleted_rows_reclaimed_by"
    target: "compaction"
    explanation: "A later segment rewrite can leave deleted rows out of the replacement."
    condition: "The rewrite processes the affected data."
    scope: "Segment storage after a Delete."
    evidence: ["compaction-filter", "ttl-compaction-rewrite"]
---

<!-- qrh:intro:start -->
# Delete

Released 3.0.6

Removes rows selected by primary keys or a filter.

## Must I load the collection before deleting rows?

A direct primary-key equality or membership delete can run unloaded. For a filter such as product status, [load the collection](../data-lifecycle/load-collection.md) first so Milvus can find the matching keys. A later [compaction](../data-lifecycle/compaction.md) can reclaim their storage.

[Released primary-key Delete paths](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_delete.go#L702-L757) · [Released expression Delete read path](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_delete.go#L643-L699) · [Released compaction row filter](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/compaction/entity_filter.go#L50-L67)
<!-- qrh:intro:end -->


## Limits

- **Known IDs.** A direct primary-key selection can proceed without loading. A filter that needs to find matches first requires a loaded collection in this release.
- **Duplicate IDs.** Deleting a matched primary key can remove multiple older rows with that key.
- **Storage.** A delete affects read visibility. A later rewrite can reclaim the space for deleted rows.

## Example

A product is discontinued.

| Selection | Read prerequisite |
| --- | --- |
| Known product ID | Direct primary-key Delete can proceed unloaded |
| All products of a given status | Load so Delete can resolve the filter to keys |

<!-- qrh:connections:start -->
## Connections

- **Uses →** [Primary key](../collections-schema/identity/primary-key.md)

  Delete marks the matching keys for removal. A primary-key equality or membership filter can use the direct path.

  [Released primary-key Delete paths](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_delete.go#L702-L757)

- **Requires →** [Load collection](../data-lifecycle/load-collection.md)

  Delete reads the collection to identify keys for a general filter. Direct primary-key deletes can proceed without that read.

  [Released Delete dispatch](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_delete.go#L470-L487) · [Released expression Delete read path](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_delete.go#L643-L699) · [Released primary-key Delete paths](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_delete.go#L702-L757)

- **Reclaimed by →** [Compaction](../data-lifecycle/compaction.md)

  A later segment rewrite can leave deleted rows out of the replacement. The rewrite processes the affected data.

  [Released compaction row filter](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/compaction/entity_filter.go#L50-L67) · [Released segment rewrite](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datanode/compactor/mix_compactor.go#L337-L390)

- **Loading changes in →** [Auto-load for read-dependent writes · Preview · master](../../../preview/operations/write-auto-load.md)

  A Delete whose expression needs a read can automatically load before the write. Enable proxy.enableAutoLoad. Direct primary-key Delete remains load-free.

  [Master Delete read retry](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/proxy/dml/task_delete.go#L813-L854) · [Master public-handler auto-load tests](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/proxy/dml_auto_load_test.go#L153-L238) · [Released primary-key Delete paths](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_delete.go#L702-L757) · [Released expression Delete read path](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_delete.go#L643-L699)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Delete guide](https://milvus.io/docs/delete-entities.md)
- [Released Delete dispatch](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_delete.go#L470-L487)
- [Released primary-key Delete paths](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_delete.go#L702-L757)
- [Released expression Delete read path](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_delete.go#L643-L699)
- [Released duplicate-key and deletion test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L6007-L6055)
- [Released compaction row filter](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/compaction/entity_filter.go#L50-L67)
<!-- qrh:sources:end -->
