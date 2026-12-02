---
id: snapshot
parent: data-lifecycle
kind: leaf
title: Snapshot
summary: Captures one collection at a point in time by keeping its schema, index metadata, and references to stored segment files.
edition: "3.0.6"
aliases: [snapshots, point-in-time recovery, restore snapshot, external snapshot restore, export snapshot, pin snapshot, snapshot backup, snapshot import, milvus-table]
applicability: "Collection-level capture. Named restore creates a new collection in the same cluster. URI-based restore and export depend on the object store."
decision:
  question: Will a snapshot include the rows I just inserted?
  answer: A successful [insert](../operations/insert.md) can still be waiting to reach storage. Snapshot
    creation does not flush writes. To include the latest rows, pause writes, flush the collection, and
    wait for the flush to finish before capture.
  evidence:
    - snapshot-capture-design
    - snapshot-capture
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [struct-import-guard, snapshot-guide, snapshot-manage, snapshot-external-view, snapshot-capture-design, snapshot-capture, snapshot-restore-target, snapshot-restore-properties, snapshot-go-api, snapshot-external-design, snapshot-pin-limit, snapshot-pin-expiry, snapshot-drop-cascade, snapshot-protection-config, snapshot-protection-validation, snapshot-protection-window, snapshot-file-gc, snapshot-import-contract, snapshot-import-v3]
relationships:
  - id: snapshot-restore-observes-entity-ttl
    review: {status: reviewed against sources, date: "2026-11-25", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: restored_visibility_limited_by
    target: entity-ttl
    explanation: "Restore copies the stored expiry field and its collection designation. Search and Query can still skip captured rows whose deadlines have passed."
    condition: "The restored collection has a `ttl_field` and the row has a non-null deadline."
    scope: "Read visibility after restoring a captured managed collection."
    evidence: [snapshot-restore-properties, snapshot-manage, ttl-search, ttl-query]
  - id: snapshot-restore-observes-collection-ttl
    review: {status: reviewed against sources, date: "2026-11-25", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: restored_visibility_limited_by
    target: collection-ttl
    explanation: "Restore preserves the captured collection retention setting. Age-based filtering can still hide historical rows."
    condition: "The captured `collection.ttl.seconds` is positive and the restored row is past its retention interval when read."
    scope: "Read visibility after restoring a captured managed collection."
    evidence: [snapshot-restore-properties, snapshot-guide, collection-ttl-reads]
  - id: snapshot-can-delay-compaction
    review: {status: reviewed against sources, date: "2026-11-25", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: can_delay_compaction
    target: compaction
    explanation: "A protection window can delay a Mix rewrite. The snapshot can still retain the original files after a later rewrite."
    condition: "Mix skips referenced segments while `compaction_protection_seconds` is active. File retention follows snapshot references even after that window expires."
    scope: "Managed segments referenced by a snapshot, including segments with rows that have expired."
    evidence: [snapshot-protection-window, compaction-selection, snapshot-file-gc]
---

<!-- qrh:intro:start -->
# Snapshot

Released 3.0.6

Captures one collection at a point in time by keeping its schema, index metadata, and references to stored segment files.

## Will a snapshot include the rows I just inserted?

A successful [insert](../operations/insert.md) can still be waiting to reach storage. Snapshot creation does not flush writes. To include the latest rows, pause writes, flush the collection, and wait for the flush to finish before capture.

[Released per-channel capture design](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/docs/design-docs/design_docs/20251114-snapshot_design.md#L37-L60) · [Released capture boundary](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/handler.go#L759-L811)
<!-- qrh:intro:end -->

## Limits

- **Capture.** A snapshot is immutable. Creation does not flush writes. Pause writes and wait for a flush to finish when the checkpoint must include the latest rows. Capture uses per-channel positions. `create_ts` reports the earliest of those positions.
- **Restore.** `RestoreSnapshot` starts an asynchronous job for a new collection in the same cluster. The captured schema, shard count, partition count, and TTL setting carry over.
- **Retention.** A referenced snapshot shares the source files. Dropping the source collection cascades to its snapshots. An active pin defers snapshot cleanup. A positive pin `ttl_seconds` is capped at 30 days. A value of zero keeps the pin active until unpinned. [Released pin TTL cap](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_snapshot.go#L919-L928) · [Released pin expiry rule](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/snapshot/meta.go#L1574-L1585)
- **Compaction.** Optional `compaction_protection_seconds` delays eligible rewrites of referenced segments. The server cap is `dataCoord.snapshot.maxCompactionProtectionSeconds`, seven days by default. Garbage collection continues to honor snapshot references after the window ends. [Released protection cap](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/configs/milvus.yaml#L924-L926)

## Example

A collection snapshot captures a session before its entity-level TTL deadline. A later Mix compaction rewrites the affected segment after any snapshot compaction protection has ended.

| Stage | Collection outcome | Snapshot reference |
| --- | --- | --- |
| Capture | Session is visible | References the original segment |
| TTL expires | Search and Query filter the session | Original file is retained |
| Mix rewrites the segment | Replacement omits the session | Original file is still retained |
| Restore | New collection has the row data. Its deadline can still hide it from reads | Original file is still retained |

## Export, external view, and Import

- **`RestoreExternalSnapshot` and `ExportSnapshot`.** URI-based restore accepts a referenced snapshot or an exported bundle. Export makes a self-contained copy. Across buckets, Milvus needs compatible storage that supports provider-side copy and permissions to read the source and write the target. Cross-provider copy is unsupported. Export rejects snapshots of external collections.
- **`milvus-table`.** An [External collection](../collections-schema/external-collection.md) can read a snapshot from a regular StorageV3 collection. Use the snapshot metadata URI to bind the view. Creating or refreshing the view from a snapshot of another external collection is unsupported.
- **Snapshot-sourced Import.** Import rewrites rows into an existing target collection. In 3.0.6 it accepts StorageV3 data segments and requires one complete snapshot metadata URI. The target supplies the schema, partitions, and indexes. A target with element-nullable StructArray subfields or nested scalar arrays rejects this import. [Released schema check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/util.go#L31-L69)

<!-- qrh:connections:start -->
## Connections

- **Restored visibility limited by →** [Entity-level TTL](retention/entity-ttl.md)

  Restore copies the stored expiry field and its collection designation. Search and Query can still skip captured rows whose deadlines have passed. The restored collection has a `ttl_field` and the row has a non-null deadline.

  [Released restore schema and properties](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/snapshot/manager.go#L1084-L1125) · [Manage snapshots](https://milvus.io/docs/manage-snapshots.md) · [Released Search tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1200-L1301) · [Released Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1156-L1197)

- **Restored visibility limited by →** [Collection-level TTL](retention/collection-ttl.md)

  Restore preserves the captured collection retention setting. Age-based filtering can still hide historical rows. The captured `collection.ttl.seconds` is positive and the restored row is past its retention interval when read.

  [Released restore schema and properties](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/snapshot/manager.go#L1084-L1125) · [Milvus snapshot overview and limits](https://milvus.io/docs/snapshots.md) · [Released collection TTL visibility test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L86-L135)

- **Can delay →** [Compaction](compaction.md)

  A protection window can delay a Mix rewrite. The snapshot can still retain the original files after a later rewrite. Mix skips referenced segments while `compaction_protection_seconds` is active. File retention follows snapshot references even after that window expires.

  [Released compaction protection and reference lifetime](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/snapshot/meta.go#L1255-L1285) · [Released Mix segment eligibility](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/compaction/policy/helpers.go#L128-L138) · [Released guard against deleting a referenced segment](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/gc/garbage_collector.go#L1060-L1072)

- **Can provide a point-in-time source for →** [External collection](../collections-schema/external-collection.md)

  An external collection can use a snapshot of a regular StorageV3 collection as its source. To include recent writes, wait for the source flush to finish before taking the snapshot.

  [Snapshot source validation and field ID alignment](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/rootcoord/create_collection_task.go#L519-L566) · [StorageV3 snapshot manifest requirement](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/storagev2/packed/milvus_table.go#L33-L43) · [Released capture boundary](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/handler.go#L759-L811) · [Snapshot-backed external collections](https://milvus.io/docs/snapshot-use-cases.md#data-processing-with-external-collections)

- **Import target restricted by →** [StructArray](../data-types/struct-array.md)

  Snapshot-sourced import checks the target StructArray schema before accepting the job. A nested scalar array or an element-nullable subfield in the target prevents this import.

  [Released snapshot import schema check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/util.go#L31-L69) · [Released element and nested array layout check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/field_schema.go#L247-L261) · [Released StructArray import rejection test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_import_test.go#L723-L775)

- **Captures flushed rows from →** [Insert](../operations/insert.md)

  Recently inserted rows can still be waiting to reach storage when a snapshot starts. Pause writes and wait for a flush to finish before taking a snapshot that must include the latest rows.

  [Released capture boundary](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/handler.go#L759-L811) · [Released per-channel capture design](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/docs/design-docs/design_docs/20251114-snapshot_design.md#L37-L60)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Released snapshot import schema check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/util.go#L31-L69)
- [Milvus snapshot overview and limits](https://milvus.io/docs/snapshots.md)
- [Manage snapshots](https://milvus.io/docs/manage-snapshots.md)
- [Snapshot-backed external collections](https://milvus.io/docs/snapshot-use-cases.md#data-processing-with-external-collections)
- [Released per-channel capture design](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/docs/design-docs/design_docs/20251114-snapshot_design.md#L37-L60)
- [Released capture boundary](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/handler.go#L759-L811)
- [Released new-collection requirement](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/snapshot/manager.go#L1022-L1038)
- [Released restore schema and properties](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/snapshot/manager.go#L1084-L1125)
- [Released Go restore and export API](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/milvusclient/snapshot.go#L122-L194)
- [Released URI restore and export design](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/docs/design-docs/design_docs/20260609-external-snapshot-export-restore.md#L10-L47)
- [Released snapshot pin limit](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_snapshot.go#L919-L928)
- [Released snapshot pin expiry](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/snapshot/meta.go#L1574-L1585)
- [Released source collection drop and active pins](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/snapshot/meta.go#L719-L754)
- [Released maximum compaction protection setting](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/configs/milvus.yaml#L924-L926)
- [Released compaction protection request validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/services.go#L2395-L2414)
- [Released compaction protection and reference lifetime](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/snapshot/meta.go#L1255-L1285)
- [Released guard against deleting a referenced segment](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/gc/garbage_collector.go#L1060-L1072)
- [Released snapshot Import request and target](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/docs/design-docs/design_docs/20260902-snapshot-sourced-storagev3-backup-import.md#L251-L309)
- [Released StorageV3 data segment guard](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/bulkimport/snapshot.go#L346-L363)
<!-- qrh:sources:end -->
