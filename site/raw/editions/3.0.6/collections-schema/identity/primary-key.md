---
id: "primary-key"
parent: "identity"
kind: "leaf"
title: "Primary key"
summary: "Identifies rows for lookup, deletion and upsert."
edition: "3.0.6"
aliases: ["pk", "primary field", "id", "AutoID"]
applicability: "A managed collection has one primary field. External collections have separate rules."
decision:
  question: Does a primary key prevent duplicate inserts?
  answer: Standard [Insert](../../operations/insert.md) accepts another row with the same key. To update a
    product under its existing ID, use [Upsert](../../operations/upsert.md). A managed collection has
    exactly one primary field, either INT64 or VARCHAR.
  evidence:
    - duplicate-pk
    - pk-validation
    - upsert-prep
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [upsert-prep, "pk-guide", "pk-validation", "insert-auto-id", "duplicate-pk"]
relationships: []
---

<!-- qrh:intro:start -->
# Primary key

Released 3.0.6

Identifies rows for lookup, deletion and upsert.

## Does a primary key prevent duplicate inserts?

Standard [Insert](../../operations/insert.md) accepts another row with the same key. To update a product under its existing ID, use [Upsert](../../operations/upsert.md). A managed collection has exactly one primary field, either INT64 or VARCHAR.

[Released duplicate-key and deletion test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L6007-L6055) · [Released primary-field validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L798) · [Released Upsert mode routing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L317-L373)
<!-- qrh:intro:end -->


## Limits

- **Field type.** Use exactly one `INT64` or `VARCHAR` primary field in a managed collection.
- **Key source.** With `autoID` off, the application supplies IDs. With it on, ordinary Insert uses generated IDs. Migration settings such as `allow_insert_auto_id` can change which input IDs Milvus accepts.
- **Uniqueness.** Standard Insert permits repeated keys. Design an update path around Upsert and account for any existing duplicates.

## Example

An application keeps product identifiers from another system.

| Key strategy | Effect |
| --- | --- |
| Supply product IDs | The source ID can be used directly for Get |
| Generate IDs with AutoID | Save the returned IDs for later key-based operations |

<!-- qrh:connections:start -->
## Connections

- **Identifies rows for →** [External collection](../external-collection.md)

  File-backed external collections use a virtual primary key. A self-managed milvus-table target can also map a compatible source primary key as its own. With a virtual key, map the source ID as an ordinary field to filter by its original value.

  [External schema and primary key restrictions](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L2716-L2783) · [Snapshot primary key and field definition matching](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L3204-L3237)

- **Accepts type →** [INT64](../../data-types/int64.md)

  INT64 is the signed integer type eligible for the primary field. Declare it as the one primary field. AutoID can generate the key when enabled.

  [Released primary key type check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L786)

- **Accepts type →** [VARCHAR](../../data-types/varchar.md)

  VARCHAR is one of the two types eligible for the primary field. Declare it as the one primary field and set max_length.

  [Released primary key type check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L786) · [Released max_length schema validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L287-L316)

- **Identifies rows for →** [Import](../../operations/bulk-import.md)

  The target schema determines who supplies each row’s key. With ordinary AutoID settings, omit the primary-key field. With application-assigned IDs, supply it in every row.

  [AutoID validation in the JSON reader](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/json/row_parser.go#L166-L194) · [Required, nullable and defaulted fields in JSON](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/json/row_parser.go#L245-L265)

- **Identifies rows for →** [Delete](../../operations/delete.md)

  Delete marks the matching keys for removal. A primary-key equality or membership filter can use the direct path.

  [Released primary-key Delete paths](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_delete.go#L702-L757)

- **Identifies rows for →** [Get](../../operations/get.md)

  The request supplies the keys to retrieve. Use the type of the collection’s primary field.

  [Released Get projection test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L4714-L4750) · [Released primary-field validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L798)

- **Identifies rows for →** [Insert](../../operations/insert.md)

  Each new row has a primary key. By default Milvus supplies it when AutoID is enabled.

  [Released Insert AutoID test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_insert.py#L2014-L2051) · [Released primary-field validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L798)

- **Identifies rows for →** [Search](../../operations/search.md)

  Search can use the stored vector of an existing row as its query vector. Supply the primary key through ids and select the indexed vector field. Supplying query data in the same request is rejected.

  [Released search by stored primary key](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_by_pk.py#L168-L200) · [Released mutually exclusive search inputs](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_by_pk.py#L462-L490)

- **Identifies rows for →** [Upsert](../../operations/upsert.md)

  The supplied key identifies which entity to update. With AutoID, the released server preserves an existing key and allocates one for an eligible missing row.

  [Released full AutoID key test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert_test.go#L2932-L2966) · [Released partial AutoID merge test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert_test.go#L2874-L2929) · [Released partial Upsert missing-key handling](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L655-L688)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Released Upsert mode routing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L317-L373)
- [Primary field and AutoID guide](https://milvus.io/docs/primary-field.md)
- [Released primary-field validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L798)
- [Released Insert AutoID test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_insert.py#L2014-L2051)
- [Released duplicate-key and deletion test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L6007-L6055)
<!-- qrh:sources:end -->
