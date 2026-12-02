---
id: bulk-import
parent: operations
kind: leaf
title: Import
summary: Appends rows from prepared files to an existing collection through an asynchronous job.
edition: "3.0.6"
aliases: [bulk import, bulk insert, import data, file import, bulk_import]
applicability: Entity files for managed collections in Milvus 3.0.6 and Zilliz Cloud serving clusters.
decision:
  question: I have an import job ID. When can I read the new rows?
  answer: A job ID confirms submission. In Milvus, wait for `Completed`, then [load the collection](../data-lifecycle/load-collection.md) or refresh an existing load and wait for it to finish. Use [Query](query.md) to check a known key or count the rows from this batch.
  evidence: [import-job, import-visibility, import-guide]
review: {status: reviewed against sources, date: "2026-12-02", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [import-job, import-visibility, import-formats, import-row-validation, import-keys, import-partition, import-group-size, import-size-check, import-capacity, import-retry-test, import-failed-retry, import-numpy-fields, import-managed, import-guide, import-preparation, import-retry-guide, import-cloud-console, import-cloud-limits, import-cloud-sdk, load-indexes, insert-guide, upsert-prep, struct-import-guard]
relationships:
  - id: bulk-import-query
    predicate: affects_results_of
    target: query
    explanation: Query can count the imported rows once the job completes and the read includes the new segments.
    condition: For a collection loaded before the import, refresh the load and wait for it to finish.
    scope: Verifying a file import in self-managed Milvus.
    evidence: [import-visibility, import-guide]
    review: {status: reviewed against sources, date: "2026-12-02", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: bulk-import-load-collection
    predicate: reads_after_load
    target: load-collection
    explanation: Load the indexed collection to read the newly imported rows. If it was already loaded, a load refresh can bring in the new segments.
    condition: This step is for reading the results after the job completes.
    scope: Read verification in self-managed Milvus.
    evidence: [import-visibility, load-indexes, import-guide]
    review: {status: reviewed against sources, date: "2026-12-02", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: bulk-import-primary-key
    predicate: uses_key
    target: primary-key
    explanation: The target schema determines who supplies each row’s key.
    condition: With ordinary AutoID settings, omit the primary-key field. With application-assigned IDs, supply it in every row.
    scope: Importing entity data into a managed collection.
    evidence: [import-keys, import-row-validation]
    review: {status: reviewed against sources, date: "2026-12-02", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: bulk-import-insert
    predicate: compare_with
    target: insert
    explanation: Insert takes rows in the client request. Import reads prepared files from storage and returns a job ID to track.
    condition: Choose the write path according to where the source rows already live.
    scope: Adding entities to a managed collection.
    evidence: [import-job, import-guide, insert-guide]
    review: {status: reviewed against sources, date: "2026-12-02", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: bulk-import-upsert
    predicate: compare_with
    target: upsert
    explanation: A fresh import job can append the same data twice. Upsert can replace an existing row or update selected fields by primary key.
    condition: Use Upsert when the incoming records are corrections to existing entities.
    scope: File ingestion and updates to existing rows.
    evidence: [import-retry-test, import-retry-guide, upsert-prep]
    review: {status: reviewed against sources, date: "2026-12-02", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: bulk-import-struct-array
    predicate: uses_input_type
    target: struct-array
    explanation: JSON, CSV and Parquet can carry nested StructArray records. NumPy field files cannot supply struct values.
    condition: Choose a file format that can represent the struct and its subfields.
    scope: Importing StructArray values into self-managed Milvus 3.0.6.
    evidence: [import-numpy-fields, struct-import-guard, import-preparation]
    review: {status: reviewed against sources, date: "2026-12-02", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
---

<!-- qrh:intro:start -->
# Import

Released 3.0.6

Appends rows from prepared files to an existing collection through an asynchronous job.

## I have an import job ID. When can I read the new rows?

A job ID confirms submission. In Milvus, wait for `Completed`, then [load the collection](../data-lifecycle/load-collection.md) or refresh an existing load and wait for it to finish. Use [Query](query.md) to check a known key or count the rows from this batch.

[Import job ID and progress details](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/distributed/proxy/httpserver/handler_v2.go#L4093-L4123) · [Visibility before commit and after a load refresh](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/integration/import/2pc_import_test.go#L393-L430) · [Milvus file import workflow](https://milvus.io/docs/import-data.md)
<!-- qrh:intro:end -->

## Limits

### Preparing the files

- **Match the target schema.** Create the managed collection first. Supply each required field with the declared type and vector dimension. With AutoID off, include the primary key. With the default AutoID behavior, omit it so Milvus can generate it. External collections reject Import. [Import rejects external collection targets](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/impl.go#L6212-L6220) · [Preparing files for Milvus](https://milvus.io/docs/prepare-source-data.md) · [AutoID validation in the JSON reader](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/json/row_parser.go#L166-L194) · [Required, nullable and defaulted fields in JSON](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/json/row_parser.go#L245-L265)
- **Group paths by batch.** In self-managed Milvus, put each Parquet, JSON, JSON Lines (.jsonl or .ndjson) or CSV file in its own group. For NumPy, group the field-named .npy files for the same rows together in matching row order. To import StructArray values, use Parquet, JSON or CSV. [File grouping and recognized formats](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/util.go#L118-L162) · [NumPy field filenames and StructArray restrictions](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/numpy/util.go#L71-L111) · [Preparing files for Milvus](https://milvus.io/docs/prepare-source-data.md)
- **Choose the partition once per job.** Without a partition key, name one existing partition or let Milvus use the default. With a partition key, omit the partition name so Milvus can route each row by its key. [Partition routing for file import](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_import.go#L215-L237)

### Self-managed Milvus 3.0.6

- **Size the job.** Stage the files in object storage that Milvus can read. The configurable defaults are 1,024 file groups per request, 16 GiB per group, and 1,024 pending or running jobs across the cluster. The size limit applies to the whole NumPy group. [Milvus file import workflow](https://milvus.io/docs/import-data.md) · [Request and concurrent job defaults](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/component_param.go#L7389-L7407) · [Maximum size of a row file or column group](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/component_param.go#L8332-L8340) · [Size limit in bytes](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datanode/importv2/task_preimport.go#L223-L233)
- **Track the job to completion.** Save the ID from `bulk_import` and poll `get_import_progress`. Check the job state, imported row count and failure reason. If you chose manual commit with `auto_commit` disabled, `Uncommitted` means the rows are staged and still invisible. Commit the job, then wait for `Completed`. [Import job ID and progress details](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/distributed/proxy/httpserver/handler_v2.go#L4093-L4123) · [Visibility before commit and after a load refresh](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/integration/import/2pc_import_test.go#L393-L430) · [Milvus file import workflow](https://milvus.io/docs/import-data.md)
- **Retry a lost response safely.** Set the `Idempotency-Key` HTTP header on the first submission. If the response is lost, reuse the key for the same collection and batch while Milvus retains it. A new key can start another import of the same files. If the original job is confirmed failed, fix the cause and use a new key. If its history has expired, check the data before resubmitting. [A repeated request key imports the rows once](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/integration/import/idempotency_test.go#L107-L143) · [A retry can return the original failed job](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/import_services_test.go#L594-L616) · [Milvus idempotent import and retry window](https://milvus.io/docs/idempotent-import.md)

### Zilliz Cloud

The console accepts a local JSON or Parquet file up to **1 GB**. For NumPy, use object storage. For larger uploads, the console also supports a managed volume. With the Cloud SDK, identify the target cluster and collection, submit the files and keep the returned job ID to check progress. A direct bucket import needs read access to the objects. [Zilliz Cloud console import sources](https://docs.zilliz.com/docs/import-data-on-web-ui) · [Zilliz Cloud job submission and progress](https://docs.zilliz.com/docs/import-data-via-sdks)

| Console import from object storage | Maximum per request | Maximum per JSON or Parquet file, or per NumPy subdirectory |
| --- | --- | --- |
| Free | 1 GB | 1 GB |
| Serverless or Dedicated | 1 TB | 10 GB |

Both rows allow up to 1,000 files, or 1,000 subdirectories for NumPy. For example, a 2 GB Parquet file fits the Dedicated object-storage limits and exceeds the local upload limit. [Zilliz Cloud console import limits](https://docs.zilliz.com/docs/limits#data-import)

## Example

A nightly product feed contains three Parquet files and 12,000 new products. Give the batch a retry key, put each file in its own group and submit one Milvus import job. If the connection drops before you receive the ID, retry with that key. After the job completes, refresh the already-loaded collection and use Query to count rows with that feed’s batch identifier. Expect 12,000 even if older feeds are still in the collection.

<!-- qrh:connections:start -->
## Connections

- **Changes results of →** [Query](query.md)

  Query can count the imported rows once the job completes and the read includes the new segments. For a collection loaded before the import, refresh the load and wait for it to finish.

  [Visibility before commit and after a load refresh](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/integration/import/2pc_import_test.go#L393-L430) · [Milvus file import workflow](https://milvus.io/docs/import-data.md)

- **Read imported rows after →** [Load collection](../data-lifecycle/load-collection.md)

  Load the indexed collection to read the newly imported rows. If it was already loaded, a load refresh can bring in the new segments. This step is for reading the results after the job completes.

  [Visibility before commit and after a load refresh](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/integration/import/2pc_import_test.go#L393-L430) · [Released load and index requirements](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L3248-L3298) · [Milvus file import workflow](https://milvus.io/docs/import-data.md)

- **Uses →** [Primary key](../collections-schema/identity/primary-key.md)

  The target schema determines who supplies each row’s key. With ordinary AutoID settings, omit the primary-key field. With application-assigned IDs, supply it in every row.

  [AutoID validation in the JSON reader](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/json/row_parser.go#L166-L194) · [Required, nullable and defaulted fields in JSON](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/json/row_parser.go#L245-L265)

- **Compare with →** [Insert](insert.md)

  Insert takes rows in the client request. Import reads prepared files from storage and returns a job ID to track. Choose the write path according to where the source rows already live.

  [Import job ID and progress details](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/distributed/proxy/httpserver/handler_v2.go#L4093-L4123) · [Milvus file import workflow](https://milvus.io/docs/import-data.md) · [Insert guide](https://milvus.io/docs/insert-update-delete.md)

- **Compare with →** [Upsert](upsert.md)

  A fresh import job can append the same data twice. Upsert can replace an existing row or update selected fields by primary key. Use Upsert when the incoming records are corrections to existing entities.

  [A repeated request key imports the rows once](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/integration/import/idempotency_test.go#L107-L143) · [Milvus idempotent import and retry window](https://milvus.io/docs/idempotent-import.md) · [Released Upsert mode routing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L317-L373)

- **Accepts input of type →** [StructArray](../data-types/struct-array.md)

  JSON, CSV and Parquet can carry nested StructArray records. NumPy field files cannot supply struct values. Choose a file format that can represent the struct and its subfields.

  [NumPy field filenames and StructArray restrictions](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/numpy/util.go#L71-L111) · [Released snapshot import schema check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/util.go#L31-L69) · [Preparing files for Milvus](https://milvus.io/docs/prepare-source-data.md)

- **Compare with →** [External collection](../collections-schema/external-collection.md)

  Import copies rows into a writable managed collection. An external collection keeps a read-only reference to the source data. Choose Import if the destination must own and update its copy of the rows.

  [Import rejects external collection targets](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/impl.go#L6212-L6220) · [Milvus file import workflow](https://milvus.io/docs/import-data.md) · [Snapshot-backed external collections](https://milvus.io/docs/snapshot-use-cases.md#data-processing-with-external-collections) · [Zilliz Cloud external collection limits](https://docs.zilliz.com/docs/external-collection-limits)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-12-02.

- [Import job ID and progress details](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/distributed/proxy/httpserver/handler_v2.go#L4093-L4123)
- [Visibility before commit and after a load refresh](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/integration/import/2pc_import_test.go#L393-L430)
- [File grouping and recognized formats](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/util.go#L118-L162)
- [Required, nullable and defaulted fields in JSON](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/json/row_parser.go#L245-L265)
- [AutoID validation in the JSON reader](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/json/row_parser.go#L166-L194)
- [Partition routing for file import](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_import.go#L215-L237)
- [Maximum size of a row file or column group](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/component_param.go#L8332-L8340)
- [Size limit in bytes](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datanode/importv2/task_preimport.go#L223-L233)
- [Request and concurrent job defaults](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/component_param.go#L7389-L7407)
- [A repeated request key imports the rows once](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/integration/import/idempotency_test.go#L107-L143)
- [A retry can return the original failed job](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/import_services_test.go#L594-L616)
- [NumPy field filenames and StructArray restrictions](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/numpy/util.go#L71-L111)
- [Import rejects external collection targets](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/impl.go#L6212-L6220)
- [Milvus file import workflow](https://milvus.io/docs/import-data.md)
- [Preparing files for Milvus](https://milvus.io/docs/prepare-source-data.md)
- [Milvus idempotent import and retry window](https://milvus.io/docs/idempotent-import.md)
- [Zilliz Cloud console import sources](https://docs.zilliz.com/docs/import-data-on-web-ui)
- [Zilliz Cloud console import limits](https://docs.zilliz.com/docs/limits#data-import)
- [Zilliz Cloud job submission and progress](https://docs.zilliz.com/docs/import-data-via-sdks)
- [Released load and index requirements](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L3248-L3298)
- [Insert guide](https://milvus.io/docs/insert-update-delete.md)
- [Released Upsert mode routing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L317-L373)
- [Released snapshot import schema check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/importutilv2/util.go#L31-L69)
<!-- qrh:sources:end -->
