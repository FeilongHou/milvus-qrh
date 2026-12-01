---
id: "compaction"
parent: "data-lifecycle"
kind: "leaf"
title: "Compaction changes"
summary: "Adds durable manual rewrite targets and time-based clustering to the reviewed master revision."
edition: "preview"
aliases: ["compaction", "target-based compaction", "manual rewrite target", "compaction backlog", "deferred bloom filter", "timestamp clustering", "Storage V3 compaction"]
applicability: "Reviewed master snapshot. The target rewrite path, backlog cap, deferred Bloom-filter sizing and segment pruning have separate controls."
decision:
  question: Can a manual rewrite be executing with zero plans?
  answer: With target-based compaction enabled, a plain manual request can stay active before a plan exists.
    A [snapshot protection window](snapshot.md) can keep a matching segment waiting. Check the target
    status as well as the plan count.
  evidence:
    - preview-compaction-controls
    - preview-compaction-status-test
    - preview-compaction-target-snapshot
review: {status: reviewed against sources, date: "2026-11-30", revision: "07efc619dc9942bdd9263e5a3cfdad90405aa170"}
sources: ["preview-compaction-target-design", "preview-compaction-controls", "preview-compaction-request", "preview-compaction-target", "preview-compaction-scope", "preview-compaction-target-snapshot", "preview-compaction-status-test", "preview-compaction-type", "preview-compaction-time-test", "preview-compaction-time-design", "preview-compaction-prune", "preview-compaction-bloom", "preview-compaction-bloom-config", "preview-compaction-v3", "preview-compaction-storage-policy", "preview-compaction-placement", "preview-compaction-plan-allocations"]
relationships:
  - id: "preview-target-changes-compaction"
    review: {status: reviewed against sources, date: "2026-11-25", revision: "07efc619dc9942bdd9263e5a3cfdad90405aa170"}
    predicate: "changes_compaction_for"
    target: "compaction"
    targetEdition: "3.0.6"
    editionLabel: "Released 3.0.6"
    explanation: "Plain manual compaction can persist a finite rewrite target and return its ID before any plans exist."
    condition: "Enable dataCoord.compaction.enableTargetBasedCompaction and submit a plain manual request without a target size, L0, or clustering."
    scope: "Managed collections at the reviewed master revision."
    evidence: ["preview-compaction-request", "preview-compaction-status-test", "compaction-request"]
  - id: "preview-compaction-can-cluster-by-timestamptz"
    review: {status: reviewed against sources, date: "2026-11-25", revision: "07efc619dc9942bdd9263e5a3cfdad90405aa170"}
    predicate: "can_cluster_by"
    target: "timestamptz"
    targetEdition: "3.0.6"
    editionLabel: "Released 3.0.6"
    explanation: "Master can cluster segments by the absolute instants in a TIMESTAMPTZ field."
    condition: "Designate the field as the clustering key on master. Segment pruning for compatible time-range filters also requires queryNode.enableSegmentPrune."
    scope: "Scalar clustering compaction on master. The 3.0.6 clustering-key whitelist excludes TIMESTAMPTZ."
    evidence: ["preview-compaction-type", "preview-compaction-time-test", "preview-compaction-time-design", "preview-compaction-prune", "compaction-released-clustering-type"]
---

<!-- qrh:intro:start -->
# Compaction changes

Preview · master

Adds durable manual rewrite targets and time-based clustering to the reviewed master revision.

## Can a manual rewrite be executing with zero plans?

With target-based compaction enabled, a plain manual request can stay active before a plan exists. A [snapshot protection window](snapshot.md) can keep a matching segment waiting. Check the target status as well as the plan count.

[Master target and backlog controls](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/configs/milvus.yaml#L921-L939) · [Master target state tests](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/compaction/inspector_test.go#L253-L275) · [Master test for a protected segment](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/compaction/targets/reconciler_test.go#L303-L337)
<!-- qrh:intro:end -->

## Limits

- **Target opt-in.** `dataCoord.compaction.enableTargetBasedCompaction` defaults to false. It applies to a plain manual rewrite. L0, clustering and force merge use their existing request paths.
- **Scope.** A target covers eligible segments for one managed collection up to the request timestamp, with optional segment IDs. The target path rejects partition and channel filters.
- **Progress.** DataCoord saves the target before creating plans and can resume it after restart. A pending snapshot can block submission. Protection added later can keep the target active until matching work can resume.
- **Status.** `get_compaction_state` can report `Executing` while zero plans are running. Reconciliation determines when a target is satisfied.

## Example

A plain manual request arrives with target-based compaction enabled.

| Stage | What an operator sees |
| --- | --- |
| Request accepted | A target ID and zero plans |
| A matching segment is protected | The target stays active while the segment is protected |
| Matching work is drained | The target becomes inactive. Status can report Completed once its tasks stop running |

## Planning and storage changes

- **Reconciliation and backlog.** `dataCoord.compaction.target.maxEventsPerReconcile` defaults to 100. `dataCoord.compaction.maxTaskNum` separately caps pending plus running work for background scheduling. Its default of zero leaves the soft cap unlimited. The cap can pause target reconciliation. Immediate manual compaction is exempt.
- **Clustering.** A `TIMESTAMPTZ` clustering key groups rows by absolute time. `queryNode.enableSegmentPrune` defaults to false. When enabled, compatible time-range filters can skip segments using their range statistics.
- **Bloom filters.** `dataNode.compaction.enableDeferredBloomFilter` defaults to false. For Mix plans expected to produce multiple outputs, it sizes each output's primary-key Bloom filter from the actual row count.
- **Worker placement.** DataCoord uses estimated memory to select eligible DataNodes and CPU to rank them. An idle worker can run one task alone when the estimate exceeds available memory.
- **Storage default.** `common.storage.useLoonFFI` defaults to true on the reviewed master. `dataCoord.compaction.storageVersion.enabled` controls version rewrites of existing segments.
- **Planner allocations.** The November 24 change reduces DataCoord allocations in compaction planning.

<!-- qrh:connections:start -->
## Connections

- **Changes behavior of →** [Compaction · Released 3.0.6](../../editions/3.0.6/data-lifecycle/compaction.md)

  Plain manual compaction can persist a finite rewrite target and return its ID before any plans exist. Enable dataCoord.compaction.enableTargetBasedCompaction and submit a plain manual request without a target size, L0, or clustering.

  [Master durable target response](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/services.go#L1488-L1526) · [Master target state tests](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/compaction/inspector_test.go#L253-L275) · [Released manual request and no-plan result](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/services.go#L1375-L1407)

- **Can cluster by →** [TIMESTAMPTZ · Released 3.0.6](../../editions/3.0.6/data-types/timestamptz.md)

  Master can cluster segments by the absolute instants in a TIMESTAMPTZ field. Designate the field as the clustering key on master. Segment pruning for compatible time-range filters also requires queryNode.enableSegmentPrune.

  [Master clustering-key whitelist](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/pkg/util/typeutil/schema.go#L737-L751) · [Master timestamp clustering order test](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datanode/compactor/clustering_compactor_test.go#L1287-L1300) · [Master timestamp clustering design](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/docs/design-docs/design_docs/20261016-timestamptz-clustering-key.md#L11-L30) · [Master segment pruning default](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/configs/milvus.yaml#L840-L844) · [Released clustering-key whitelist](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L712-L724)

- **Can be delayed by →** [Snapshot changes](snapshot.md)

  A matching segment protected by a snapshot can keep a manual rewrite target active until the segment becomes eligible. Target-based compaction is enabled and the snapshot protects a segment matched by an active target.

  [Master test for a protected segment](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/compaction/targets/reconciler_test.go#L303-L337) · [Master target and backlog controls](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/configs/milvus.yaml#L921-L939)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against master revision [07efc619dc9942bdd9263e5a3cfdad90405aa170](https://github.com/milvus-io/milvus/commit/07efc619dc9942bdd9263e5a3cfdad90405aa170) on 2026-11-30.

- [Master target-based compaction design](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/docs/design-docs/design_docs/20260603-target-basecompaction.md#L12-L38)
- [Master target and backlog controls](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/configs/milvus.yaml#L921-L939)
- [Master durable target response](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/services.go#L1488-L1526)
- [Master target request restrictions and persistence](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/compaction/trigger_v2.go#L337-L373)
- [Master target timestamp scope](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/compaction/targets/target.go#L344-L371)
- [Master test for a protected segment](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/compaction/targets/reconciler_test.go#L303-L337)
- [Master target state tests](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/compaction/inspector_test.go#L253-L275)
- [Master clustering-key whitelist](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/pkg/util/typeutil/schema.go#L737-L751)
- [Master timestamp clustering order test](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datanode/compactor/clustering_compactor_test.go#L1287-L1300)
- [Master timestamp clustering design](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/docs/design-docs/design_docs/20261016-timestamptz-clustering-key.md#L11-L30)
- [Master segment pruning default](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/configs/milvus.yaml#L840-L844)
- [Master deferred Bloom-filter sizing](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datanode/compactor/mix_compactor.go#L167-L179)
- [Master deferred sizing default and scope](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/configs/milvus.yaml#L1160-L1166)
- [Master Storage V3 default](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/configs/milvus.yaml#L1347-L1350)
- [Master storage version rewrite eligibility](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/compaction/policy/storage_version.go#L179-L197)
- [Master DataNode worker placement design](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/docs/design-docs/design_docs/20260827-datanode-cpu-memory-slots.md#L62-L76)
- [Master compaction planner allocation change](https://github.com/milvus-io/milvus/pull/55768)
<!-- qrh:sources:end -->
