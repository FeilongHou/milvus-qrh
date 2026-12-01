---
id: snapshot
parent: data-lifecycle
kind: leaf
title: Snapshot changes
summary: Extends snapshot-sourced Import to StorageV2 and mixed snapshots, and fixes restore of evolved StructArray schemas.
edition: preview
aliases: [snapshot, mixed V2 V3 snapshot import, snapshot metadata key, bucket-relative snapshot import, restore snapshot, snapshot struct evolution]
applicability: "Snapshot-sourced Import and snapshot restore at the reviewed master revision."
decision:
  question: Can I import a snapshot containing both V2 and V3 segments?
  answer: The pinned master accepts a mix of Storage V2 and V3 data segments when importing into an existing
    compatible collection. Version 1 is unsupported. [Snapshot · Released
    3.0.6](../../editions/3.0.6/data-lifecycle/snapshot.md) accepts only V3 data segments on this import
    path.
  evidence:
    - preview-snapshot-import-formats
    - snapshot-import-v3
    - preview-snapshot-import-schema
review: {status: reviewed against sources, date: "2026-11-30", revision: "07efc619dc9942bdd9263e5a3cfdad90405aa170"}
sources: [snapshot-import-v3, preview-snapshot-import-v2-pr, preview-snapshot-import-key-pr, preview-snapshot-schema-pr, preview-snapshot-struct-pr, preview-snapshot-import-storage, preview-snapshot-import-formats, preview-snapshot-import-keys, preview-snapshot-import-schema, preview-snapshot-struct-test, preview-compaction-target-snapshot]
relationships:
  - id: preview-snapshot-changes-snapshot
    review: {status: reviewed against sources, date: "2026-11-25", revision: "07efc619dc9942bdd9263e5a3cfdad90405aa170"}
    predicate: changes_snapshot_for
    target: snapshot
    targetEdition: "3.0.6"
    editionLabel: Released 3.0.6
    explanation: "Master adds snapshot-sourced Import for StorageV2 and mixed StorageV2/StorageV3 data segments. The 3.0.6 Import path accepts StorageV3 data segments."
    condition: "Use snapshot-sourced bulk Import to write into an existing collection."
    scope: "Snapshot-sourced Import in the pinned master and 3.0.6 server revisions."
    evidence: [preview-snapshot-import-formats, preview-snapshot-import-v2-pr, snapshot-import-v3]
  - id: preview-snapshot-can-delay-target-compaction
    review: {status: reviewed against sources, date: "2026-11-25", revision: "07efc619dc9942bdd9263e5a3cfdad90405aa170"}
    predicate: can_delay_compaction
    target: compaction
    explanation: "A matching segment protected by a snapshot can keep a manual rewrite target active until the segment becomes eligible."
    condition: "Target-based compaction is enabled and the snapshot protects a segment matched by an active target."
    scope: "Target-based manual Mix compaction at the reviewed master revision."
    evidence: [preview-compaction-target-snapshot, preview-compaction-controls]
---

<!-- qrh:intro:start -->
# Snapshot changes

Preview · master

Extends snapshot-sourced Import to StorageV2 and mixed snapshots, and fixes restore of evolved StructArray schemas.

## Can I import a snapshot containing both V2 and V3 segments?

The pinned master accepts a mix of Storage V2 and V3 data segments when importing into an existing compatible collection. Version 1 is unsupported. [Snapshot · Released 3.0.6](../../editions/3.0.6/data-lifecycle/snapshot.md) accepts only V3 data segments on this import path.

[Master StorageV2 and StorageV3 data segment admission](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/bulkimport/snapshot.go#L371-L400) · [Released StorageV3 data segment guard](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/bulkimport/snapshot.go#L346-L363) · [Master snapshot Import schema checks](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/bulkimport/snapshot.go#L794-L860)
<!-- qrh:intro:end -->

## Limits

- **Import formats.** Snapshot-sourced Import accepts StorageV2 and StorageV3 data segments, including a mixture in one snapshot. StorageV1 data segments remain unsupported. Import requires an existing target collection.
- **Import location.** With `external_spec` omitted, Import accepts a bucket-relative metadata key or a full URI matching the instance’s configured storage. With `external_spec` supplied, Import requires a full metadata URI. `RestoreExternalSnapshot` has its own full-URI contract.
- **Import schema.** Matching uses physical field IDs. For fields present in both schemas, validation checks nullable settings, vector type and dimensions, vector-array element settings, and whether a VARCHAR source’s `max_length` fits the target.

## Example

A snapshot contains both StorageV2 and StorageV3 data segments. The target collection already exists.

| Edition | Snapshot-sourced Import |
| --- | --- |
| 3.0.6 | Rejects the StorageV2 data segment |
| Preview · master | Accepts both data segment versions when the target schema and source location pass validation |

## StructArray restore

`RestoreSnapshot` preserves the origin marker for added struct sub-fields so older copied segments retain their schema-evolution read behavior. The upstream test covers snapshots after sub-field adds and drops.

<!-- qrh:connections:start -->
## Connections

- **Changes behavior of →** [Snapshot · Released 3.0.6](../../editions/3.0.6/data-lifecycle/snapshot.md)

  Master adds snapshot-sourced Import for StorageV2 and mixed StorageV2/StorageV3 data segments. The 3.0.6 Import path accepts StorageV3 data segments. Use snapshot-sourced bulk Import to write into an existing collection.

  [Master StorageV2 and StorageV3 data segment admission](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/bulkimport/snapshot.go#L371-L400) · [Master StorageV2 and mixed snapshot Import change](https://github.com/milvus-io/milvus/pull/55175) · [Released StorageV3 data segment guard](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/bulkimport/snapshot.go#L346-L363)

- **Can delay →** [Compaction changes](compaction.md)

  A matching segment protected by a snapshot can keep a manual rewrite target active until the segment becomes eligible. Target-based compaction is enabled and the snapshot protects a segment matched by an active target.

  [Master test for a protected segment](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/compaction/targets/reconciler_test.go#L303-L337) · [Master target and backlog controls](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/configs/milvus.yaml#L921-L939)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against master revision [07efc619dc9942bdd9263e5a3cfdad90405aa170](https://github.com/milvus-io/milvus/commit/07efc619dc9942bdd9263e5a3cfdad90405aa170) on 2026-11-30.

- [Released StorageV3 data segment guard](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/bulkimport/snapshot.go#L346-L363)
- [Master StorageV2 and mixed snapshot Import change](https://github.com/milvus-io/milvus/pull/55175)
- [Master bucket-relative snapshot Import change](https://github.com/milvus-io/milvus/pull/55620)
- [Master snapshot Import target schema validation change](https://github.com/milvus-io/milvus/pull/55370)
- [Master StructArray origin-marker restore fix](https://github.com/milvus-io/milvus/pull/55759)
- [Master snapshot Import storage formats](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/docs/design-docs/design_docs/20260902-snapshot-sourced-storagev3-backup-import.md#L46-L79)
- [Master StorageV2 and StorageV3 data segment admission](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/bulkimport/snapshot.go#L371-L400)
- [Master metadata URI and bucket-relative key rules](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/docs/design-docs/design_docs/20260902-snapshot-sourced-storagev3-backup-import.md#L316-L333)
- [Master snapshot Import schema checks](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/bulkimport/snapshot.go#L794-L860)
- [Master StructArray restore integration test](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/tests/integration/import/struct_evolution_restore_test.go#L216-L277)
- [Master test for a protected segment](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/compaction/targets/reconciler_test.go#L303-L337)
<!-- qrh:sources:end -->
