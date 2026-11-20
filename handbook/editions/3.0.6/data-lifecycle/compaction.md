---
id: "compaction"
parent: "data-lifecycle"
kind: "leaf"
title: "Compaction"
summary: "Rewrites selected segments to improve storage layout and remove eligible obsolete rows."
edition: "3.0.6"
aliases: ["compact", "merge segments", "storage cleanup", "reclaim deleted rows"]
applicability: "Managed segments eligible for automatic or requested compaction."
review: {"status": "reviewed against sources", "date": "2026-11-20"}
sources: ["compaction-guide", "compaction-mix", "compaction-filter", "ttl-compaction-rewrite", "ttl-compaction"]
relationships: []
---

<!-- qrh:intro:start -->
# Compaction

Released 3.0.6

Rewrites selected segments to improve storage layout and remove eligible obsolete rows.
<!-- qrh:intro:end -->


## Limits

- **Selection.** A compaction job works on eligible segments. The released MixCompaction test waits for source indexes and checks selected and unselected segments separately.
- **Read versus storage.** Delete and TTL can change visibility before a rewrite happens.
- **Completion.** A manual request identifies a job. Inspect its completion and the rewritten segments when checking storage effects.

## Example

Two eligible segments hold active, deleted and expired rows.

| Phase | What changes |
| --- | --- |
| Before rewrite | The old segments can still contain rows filtered out on read |
| MixCompaction | Selected segments are replaced. Eligible obsolete rows can be omitted |
| Afterwards | The active rows remain available and unselected segments stay active |

<!-- qrh:connections:start -->
## Connections

- **Reclaims data expired by →** [Collection-level TTL](retention/collection-ttl.md)

  A later rewrite can omit rows past the shared retention interval. The compaction must process the affected segments.

  [Released compaction age calculation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/compaction/entity_filter.go#L104-L121) · [Released segment rewrite](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datanode/compactor/mix_compactor.go#L337-L390)

- **Reclaims data expired by →** [Entity-level TTL](retention/entity-ttl.md)

  Compaction omits expired rows from the rewritten segments. The rewrite must process the affected segments.

  [Released segment rewrite](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datanode/compactor/mix_compactor.go#L337-L390) · [Released compaction test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1341-L1386)

- **Reclaims data expired by →** [Delete](../operations/delete.md)

  A later segment rewrite can leave deleted rows out of the replacement. The rewrite processes the affected data.

  [Released compaction row filter](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/compaction/entity_filter.go#L50-L67) · [Released segment rewrite](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datanode/compactor/mix_compactor.go#L337-L390)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-20.

- [Compaction reference](https://milvus.io/api-reference/pymilvus/v3.0.x/MilvusClient/Management/compact.md)
- [Released MixCompaction replacement test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_compact.py#L240-L298)
- [Released compaction row filter](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/compaction/entity_filter.go#L50-L67)
- [Released segment rewrite](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datanode/compactor/mix_compactor.go#L337-L390)
- [Released compaction test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1341-L1386)
<!-- qrh:sources:end -->
