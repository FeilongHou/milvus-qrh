---
id: "upsert"
parent: "operations"
kind: "leaf"
title: "Upsert"
summary: "Inserts a row or updates the entity identified by its primary key."
edition: "3.0.6"
aliases: ["update row", "replace row", "merge", "partial update", "partial_update"]
applicability: "Managed collections. Read-dependent modes require a loaded collection in 3.0.6."
decision:
  question: Can I send just the price of an existing product?
  answer: Send the key and price with `partial_update` enabled. Other fields keep their values. In 3.0.6,
    [load the collection](../data-lifecycle/load-collection.md) first for this read. A full replacement
    applies insertion rules to omitted fields.
  evidence:
    - upsert-prep
    - upsert-partial-auto-id
    - insert-omissions
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [insert-omissions, "upsert-guide", "upsert-prep", "upsert-full-auto-id", "upsert-partial-auto-id", "upsert-partial-missing", "upsert-partial-retry"]
relationships:
  - id: "upsert-uses-primary-key"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "uses_key"
    target: "primary-key"
    explanation: "The supplied key identifies which entity to update."
    condition: "With AutoID, the released server preserves an existing key and allocates one for an eligible missing row."
    scope: "Full or partial Upsert in Milvus 3.0.6."
    evidence: ["upsert-full-auto-id", "upsert-partial-auto-id", "upsert-partial-missing"]
  - id: "upsert-requires-load"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "requires"
    target: "load-collection"
    explanation: "Milvus reads existing entities in full AutoID and partial Upsert."
    condition: "An ordinary full Upsert with AutoID off can proceed unloaded."
    scope: "Released 3.0.6 managed collections."
    evidence: ["upsert-prep"]
---

<!-- qrh:intro:start -->
# Upsert

Released 3.0.6

Inserts a row or updates the entity identified by its primary key.

## Can I send just the price of an existing product?

Send the key and price with `partial_update` enabled. Other fields keep their values. In 3.0.6, [load the collection](../data-lifecycle/load-collection.md) first for this read. A full replacement applies insertion rules to omitted fields.

[Released Upsert mode routing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L317-L373) · [Released partial AutoID merge test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert_test.go#L2874-L2929) · [Released Insert default-value test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_insert.py#L2421-L2496)
<!-- qrh:intro:end -->


## Limits

- **Full Upsert.** Send the replacement fields. Omitted fields follow insertion defaults or validation rules.
- **Partial Upsert.** Use `partial_update` for a field-level change. Milvus reads the existing row and keeps omitted values. A missing row needs a complete insertable payload, and field-path replacement requires existing keys.
- **AutoID in 3.0.6.** The release tests preserve existing keys in both modes. An insertable missing row receives an allocated key. Check the returned IDs.
- **Load state.** Load before using partial Upsert or full Upsert with `autoID` enabled. Full Upsert with AutoID off can write without the lookup.

## Example

An existing product has a title, price and embedding. Only its price changes.

| Mode | Effect |
| --- | --- |
| Full Upsert | Send the replacement title, price and embedding |
| Partial Upsert | Send the existing key and the new price. The omitted title and embedding are retained |

<!-- qrh:connections:start -->
## Connections

- **Uses →** [Primary key](../collections-schema/identity/primary-key.md)

  The supplied key identifies which entity to update. With AutoID, the released server preserves an existing key and allocates one for an eligible missing row.

  [Released full AutoID key test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert_test.go#L2932-L2966) · [Released partial AutoID merge test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert_test.go#L2874-L2929) · [Released partial Upsert missing-key handling](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L655-L688)

- **Requires →** [Load collection](../data-lifecycle/load-collection.md)

  Milvus reads existing entities in full AutoID and partial Upsert. An ordinary full Upsert with AutoID off can proceed unloaded.

  [Released Upsert mode routing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L317-L373)

- **Compare with →** [Insert](insert.md)

  Standard Insert can append a second row with an existing key. Upsert uses the key to replace or merge row values. Use an application-supplied key when comparing repeated writes for the same entity.

  [Released duplicate-key and deletion test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L6007-L6055) · [Released Upsert mode routing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L317-L373)

- **Loading changes in →** [Auto-load for read-dependent writes · Preview · master](../../../preview/operations/write-auto-load.md)

  Partial and full AutoID Upsert can automatically load during their read stage. Enable proxy.enableAutoLoad. Ordinary full Upsert with AutoID off still has no read stage.

  [Master Upsert read retry](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/proxy/dml/task_upsert.go#L250-L283) · [Master public-handler auto-load tests](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/proxy/dml_auto_load_test.go#L153-L238) · [Released Upsert mode routing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L317-L373)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Released Insert default-value test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_insert.py#L2421-L2496)
- [Upsert guide](https://milvus.io/docs/upsert-entities.md)
- [Released Upsert mode routing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L317-L373)
- [Released full AutoID key test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert_test.go#L2932-L2966)
- [Released partial AutoID merge test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert_test.go#L2874-L2929)
- [Released partial Upsert missing-key handling](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L655-L688)
- [Released partial AutoID insertion test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert_test.go#L4076-L4118)
<!-- qrh:sources:end -->
