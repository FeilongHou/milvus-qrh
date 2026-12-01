---
id: "compaction"
parent: "data-lifecycle"
kind: "leaf"
title: "Compaction"
summary: "Manages segment layout, propagates deletes, and reclaims eligible obsolete rows."
edition: "3.0.6"
aliases: ["compact", "merge segments", "storage cleanup", "reclaim deleted rows", "mix compaction", "L0 compaction", "force merge", "clustering compaction", "two-tier compaction", "compaction state"]
applicability: "Managed segments eligible for automatic or requested compaction."
decision:
  question: When is a deleted row removed from storage?
  answer: "[Delete](../operations/delete.md) hides the row from eligible reads. A later compaction can omit
    it when Milvus rewrites its segment. A [Snapshot](snapshot.md) that still references the old file can
    keep that file in storage."
  evidence:
    - compaction-filter
    - compaction-mix
    - snapshot-file-gc
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [snapshot-file-gc, "compaction-guide", "compaction-plans-guide", "compaction-list-guide", "compaction-modes", "compaction-force-size", "compaction-request", "compaction-state", "compaction-selection", "compaction-index-gate", "compaction-auto-config", "compaction-auto-loop", "compaction-tier-settings", "compaction-full-tier", "compaction-fragments", "compaction-l0-test", "compaction-mix", "compaction-filter", "ttl-compaction-rewrite", "ttl-compaction"]
relationships: []
---

<!-- qrh:intro:start -->
# Compaction

Released 3.0.6

Manages segment layout, propagates deletes, and reclaims eligible obsolete rows.

## When is a deleted row removed from storage?

[Delete](../operations/delete.md) hides the row from eligible reads. A later compaction can omit it when Milvus rewrites its segment. A [Snapshot](snapshot.md) that still references the old file can keep that file in storage.

[Released compaction row filter](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/compaction/entity_filter.go#L50-L67) · [Released MixCompaction replacement test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_compact.py#L240-L298) · [Released guard against deleting a referenced segment](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/gc/garbage_collector.go#L1060-L1072)
<!-- qrh:intro:end -->


## Limits

- **Eligibility.** Ordinary Mix works on visible, sorted, flushed data segments. An importing, compacting, or snapshot-protected segment can be skipped. With index-based compaction, index readiness also affects selection.
- **Manual routing.** A positive `target_size` selects force merge ahead of `is_l0` and `is_clustering`. The requested size must be at least the collection's effective segment size. It is a planning target, and output sizes can vary.
- **Completion.** A manual request returns -1 when it schedules zero plans. A job's `Completed` state can include failed or timed-out plans. Use `get_compaction_plans` to inspect individual outcomes and resulting segment IDs.
- **Visibility.** Delete and TTL can hide rows before storage is reclaimed. L0 propagates deletion records. A later rewrite of the affected data segments can omit the obsolete rows.

## Example

An engineer chooses a manual compaction mode for a managed collection.

| Request | Effect |
| --- | --- |
| Ordinary Mix | Rewrite eligible data segments and omit eligible deleted or expired rows |
| L0 via `is_l0` | Apply L0 deletion records to existing data segments |
| Clustering via `is_clustering` | Reorganize data around the collection's clustering key |
| Force merge via `target_size` | Plan new segments toward a specified size |

## Automatic planning

`dataCoord.enableCompaction` is the server switch. `dataCoord.compaction.enableAutoCompaction` gates the start of the periodic Mix loop. Within an automatic Mix pass, Milvus checks `collection.autocompaction.enabled` when set and falls back to the global automatic setting otherwise. Use `list_compaction_tasks` to inspect plans by collection.

`dataCoord.compaction.twoTierCompaction` defaults to false. When enabled, the automatic Mix planner tries to assemble near-full outputs first. It can also combine leftover fragments into smaller outputs once the fragment count in the same channel and partition exceeds `dataCoord.compaction.maxFragmentsPerGroup`, which defaults to eight.

<!-- qrh:connections:start -->
## Connections

- **Reclaims data expired by →** [Collection-level TTL](retention/collection-ttl.md)

  A later rewrite can omit rows past the shared retention interval. The compaction must process the affected segments.

  [Released compaction age calculation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/compaction/entity_filter.go#L104-L121) · [Released segment rewrite](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datanode/compactor/mix_compactor.go#L337-L390)

- **Reclaims data expired by →** [Entity-level TTL](retention/entity-ttl.md)

  Compaction omits expired rows from the rewritten segments. The rewrite must process the affected segments.

  [Released segment rewrite](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datanode/compactor/mix_compactor.go#L337-L390) · [Released compaction test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1341-L1386)

- **Can be delayed by →** [Snapshot](snapshot.md)

  A protection window can delay a Mix rewrite. The snapshot can still retain the original files after a later rewrite. Mix skips referenced segments while `compaction_protection_seconds` is active. File retention follows snapshot references even after that window expires.

  [Released compaction protection and reference lifetime](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/snapshot/meta.go#L1255-L1285) · [Released Mix segment eligibility](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/compaction/policy/helpers.go#L128-L138) · [Released guard against deleting a referenced segment](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/gc/garbage_collector.go#L1060-L1072)

- **Reclaims rows deleted by →** [Delete](../operations/delete.md)

  A later segment rewrite can leave deleted rows out of the replacement. The rewrite processes the affected data.

  [Released compaction row filter](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/compaction/entity_filter.go#L50-L67) · [Released segment rewrite](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datanode/compactor/mix_compactor.go#L337-L390)

- **Changes in →** [Compaction changes · Preview · master](../../../preview/data-lifecycle/compaction.md)

  Plain manual compaction can persist a finite rewrite target and return its ID before any plans exist. Enable dataCoord.compaction.enableTargetBasedCompaction and submit a plain manual request without a target size, L0, or clustering.

  [Master durable target response](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/services.go#L1488-L1526) · [Master target state tests](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/compaction/inspector_test.go#L253-L275) · [Released manual request and no-plan result](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/services.go#L1375-L1407)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Released guard against deleting a referenced segment](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/gc/garbage_collector.go#L1060-L1072)
- [Compaction reference](https://milvus.io/api-reference/pymilvus/v3.0.x/MilvusClient/Management/compact.md)
- [PyMilvus per-job compaction plans](https://milvus.io/api-reference/pymilvus/v3.0.x/MilvusClient/Management/get_compaction_plans.md)
- [PyMilvus compaction tasks by collection](https://milvus.io/api-reference/pymilvus/v3.0.x/MilvusClient/Management/list_compaction_tasks.md)
- [Released manual compaction routing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/compaction/trigger_v2.go#L230-L263)
- [Released force-merge size check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/compaction/policy/forcemerge.go#L66-L86)
- [Released manual request and no-plan result](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/services.go#L1375-L1407)
- [Released aggregate and per-plan outcomes](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/compaction/policy/helpers.go#L43-L110)
- [Released Mix segment eligibility](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/compaction/policy/helpers.go#L128-L138)
- [Released index readiness filter](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/compaction/trigger.go#L340-L356)
- [Released collection automatic-compaction override](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/compaction/policy/helpers.go#L140-L171)
- [Released periodic Mix startup guard](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/compaction/trigger.go#L171-L194)
- [Released two-tier planner settings](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/component_param.go#L6577-L6593)
- [Released full-tier packing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/compaction/trigger.go#L484-L508)
- [Released fragment-tier threshold](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/compaction/trigger.go#L523-L555)
- [Released L0 delete propagation test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/integration/compaction/l0_compaction_test.go#L390-L409)
- [Released MixCompaction replacement test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_compact.py#L240-L298)
- [Released compaction row filter](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/compaction/entity_filter.go#L50-L67)
- [Released segment rewrite](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datanode/compactor/mix_compactor.go#L337-L390)
- [Released compaction test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1341-L1386)
<!-- qrh:sources:end -->
