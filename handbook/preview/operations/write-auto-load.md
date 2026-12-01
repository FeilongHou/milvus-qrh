---
id: "write-auto-load"
parent: "operations"
kind: "leaf"
title: "Auto-load for read-dependent writes"
summary: "Loads an unloaded collection when a supported write needs to read existing rows."
edition: "preview"
aliases: ["automatic loading", "autoload", "auto-load", "unloaded upsert", "unloaded delete"]
applicability: "Merged master preview with proxy.enableAutoLoad enabled, for expression deletes that need a read, partial upserts and full AutoID upserts."
decision:
  question: Will an unloaded collection accept a partial upsert?
  answer: On this master revision, enable `proxy.enableAutoLoad` to let a partial upsert load the collection
    for its read. The default is off. [Upsert · Released 3.0.6](../../editions/3.0.6/operations/upsert.md)
    requires the collection to be loaded before that operation.
  evidence:
    - preview-config
    - preview-upsert
    - preview-tests
    - upsert-prep
review: {status: reviewed against sources, date: "2026-11-30", revision: "07efc619dc9942bdd9263e5a3cfdad90405aa170"}
sources: ["preview-pr", "preview-config", "preview-delete", "preview-upsert", "preview-tests", "preview-design", "upsert-prep", "delete-reads"]
relationships:
  - id: "preview-auto-load-changes-load"
    review: {status: reviewed against sources, date: "2026-11-25", revision: "07efc619dc9942bdd9263e5a3cfdad90405aa170"}
    predicate: "changes_loading_for"
    target: "load-collection"
    explanation: "Read-dependent writes can bring an unloaded collection to readiness."
    condition: "Set proxy.enableAutoLoad on the reviewed master revision."
    scope: "Preview master compared with Milvus 3.0.6."
    evidence: ["preview-config", "preview-tests", "load-indexes"]
    targetEdition: "3.0.6"
    editionLabel: "Released 3.0.6"
  - id: "preview-auto-load-changes-upsert"
    review: {status: reviewed against sources, date: "2026-11-25", revision: "07efc619dc9942bdd9263e5a3cfdad90405aa170"}
    predicate: "changes_loading_for"
    target: "upsert"
    explanation: "Partial and full AutoID Upsert can automatically load during their read stage."
    condition: "Enable proxy.enableAutoLoad. Ordinary full Upsert with AutoID off still has no read stage."
    scope: "Preview master compared with Milvus 3.0.6."
    evidence: ["preview-upsert", "preview-tests", "upsert-prep"]
    targetEdition: "3.0.6"
    editionLabel: "Released 3.0.6"
  - id: "preview-auto-load-changes-delete"
    review: {status: reviewed against sources, date: "2026-11-25", revision: "07efc619dc9942bdd9263e5a3cfdad90405aa170"}
    predicate: "changes_loading_for"
    target: "delete"
    explanation: "A Delete whose expression needs a read can automatically load before the write."
    condition: "Enable proxy.enableAutoLoad. Direct primary-key Delete remains load-free."
    scope: "Preview master compared with Milvus 3.0.6."
    evidence: ["preview-delete", "preview-tests", "delete-simple", "delete-reads"]
    targetEdition: "3.0.6"
    editionLabel: "Released 3.0.6"
---

<!-- qrh:intro:start -->
# Auto-load for read-dependent writes

Preview · master

Loads an unloaded collection when a supported write needs to read existing rows.

## Will an unloaded collection accept a partial upsert?

On this master revision, enable `proxy.enableAutoLoad` to let a partial upsert load the collection for its read. The default is off. [Upsert · Released 3.0.6](../../editions/3.0.6/operations/upsert.md) requires the collection to be loaded before that operation.

[Master auto-load setting](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/configs/milvus.yaml#L483-L487) · [Master Upsert read retry](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/proxy/dml/task_upsert.go#L250-L283) · [Master public-handler auto-load tests](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/proxy/dml_auto_load_test.go#L153-L238) · [Released Upsert mode routing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L317-L373)
<!-- qrh:intro:end -->


## Limits

- **Preview change.** PR 55392 extends automatic loading and read retry to these write modes. The released 3.0.6 read paths require an explicitly loaded target.
- **Opt-in.** `proxy.enableAutoLoad` defaults to false at the reviewed master revision. With it disabled, a read-dependent write to an unloaded collection still fails.
- **Retry boundary.** An intervening release can restart the read. The write stays outside that retry.
- **Evidence.** The upstream public-handler tests inject coordinator, query and write backends. The handbook review inspected those tests and the merged implementation.

## Example

A client sends writes to an unloaded collection with auto-load enabled in the preview.

| Write | Preview behavior |
| --- | --- |
| Partial Upsert, full AutoID Upsert or a Delete that needs to resolve a filter | Load, read, then write |
| Direct primary-key Delete or ordinary full Upsert with AutoID off | Write without loading |

<!-- qrh:connections:start -->
## Connections

- **Changes loading for →** [Load collection · Released 3.0.6](../../editions/3.0.6/data-lifecycle/load-collection.md)

  Read-dependent writes can bring an unloaded collection to readiness. Set proxy.enableAutoLoad on the reviewed master revision.

  [Master auto-load setting](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/configs/milvus.yaml#L483-L487) · [Master public-handler auto-load tests](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/proxy/dml_auto_load_test.go#L153-L238) · [Released load and index requirements](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L3248-L3298)

- **Changes loading for →** [Upsert · Released 3.0.6](../../editions/3.0.6/operations/upsert.md)

  Partial and full AutoID Upsert can automatically load during their read stage. Enable proxy.enableAutoLoad. Ordinary full Upsert with AutoID off still has no read stage.

  [Master Upsert read retry](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/proxy/dml/task_upsert.go#L250-L283) · [Master public-handler auto-load tests](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/proxy/dml_auto_load_test.go#L153-L238) · [Released Upsert mode routing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L317-L373)

- **Changes loading for →** [Delete · Released 3.0.6](../../editions/3.0.6/operations/delete.md)

  A Delete whose expression needs a read can automatically load before the write. Enable proxy.enableAutoLoad. Direct primary-key Delete remains load-free.

  [Master Delete read retry](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/proxy/dml/task_delete.go#L813-L854) · [Master public-handler auto-load tests](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/proxy/dml_auto_load_test.go#L153-L238) · [Released primary-key Delete paths](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_delete.go#L702-L757) · [Released expression Delete read path](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_delete.go#L643-L699)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against master revision [07efc619dc9942bdd9263e5a3cfdad90405aa170](https://github.com/milvus-io/milvus/commit/07efc619dc9942bdd9263e5a3cfdad90405aa170) on 2026-11-30.

- [PR 55392 and validation scope](https://github.com/milvus-io/milvus/pull/55392)
- [Master auto-load setting](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/configs/milvus.yaml#L483-L487)
- [Master Delete read retry](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/proxy/dml/task_delete.go#L813-L854)
- [Master Upsert read retry](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/proxy/dml/task_upsert.go#L250-L283)
- [Master public-handler auto-load tests](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/proxy/dml_auto_load_test.go#L153-L238)
- [Master query-client design](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/docs/design-docs/design_docs/qviews/query/query_client.md#L154-L171)
- [Released Upsert mode routing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L317-L373)
- [Released expression Delete read path](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_delete.go#L643-L699)
<!-- qrh:sources:end -->
