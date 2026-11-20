---
id: "insert"
parent: "operations"
kind: "leaf"
title: "Insert"
summary: "Adds new rows to a collection."
edition: "3.0.6"
aliases: ["add rows", "write entities", "append", "insert entities"]
applicability: "Managed collections accepting writes, including a collection that is unloaded."
review: {"status": "reviewed against sources", "date": "2026-11-20"}
sources: ["insert-guide", "insert-auto-id", "insert-omissions", "duplicate-pk", "query-unloaded"]
relationships:
  - id: "insert-uses-primary-key"
    predicate: "uses_key"
    target: "primary-key"
    explanation: "Each new row has a primary key."
    condition: "By default Milvus supplies it when AutoID is enabled."
    scope: "Managed collection Insert."
    evidence: ["insert-auto-id", "pk-validation"]
---

<!-- qrh:intro:start -->
# Insert

Released 3.0.6

Adds new rows to a collection.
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
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-20.

- [Insert guide](https://milvus.io/docs/insert-update-delete.md)
- [Released Insert AutoID test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_insert.py#L2014-L2051)
- [Released Insert default-value test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_insert.py#L2421-L2496)
- [Released duplicate-key and deletion test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L6007-L6055)
- [Released unloaded Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L4416-L4444)
<!-- qrh:sources:end -->
