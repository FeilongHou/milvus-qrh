---
id: data-lifecycle
parent: "milvus"
kind: branch
title: Data lifecycle
summary: Load data, set retention, capture snapshots, and reclaim segment storage.
edition: "3.0.6"
---

<!-- qrh:intro:start -->
# Data lifecycle

Released 3.0.6

Load data, set retention, capture snapshots, and reclaim segment storage.
<!-- qrh:intro:end -->

<!-- qrh:children:start -->
- [Compaction](compaction.md) — Manages segment layout, propagates deletes, and reclaims eligible obsolete rows.
- [Load collection](load-collection.md) — Makes collection indexes and fields available for reads.
- [Retention](retention/README.md) — Set a deadline for each row or a duration for a collection.
- [Snapshot](snapshot.md) — Captures one collection at a point in time by keeping its schema, index metadata, and references to stored segment files.
<!-- qrh:children:end -->
