---
id: external-collection
parent: collections-schema
kind: leaf
title: External collection
summary: Searches and queries data that stays in source files, a table, or a Milvus snapshot.
edition: "3.0.6"
aliases: [external collections, external table, snapshot-backed collection, cross-cluster collection]
applicability: Self-managed Milvus 3.0.6 and Zilliz Cloud Lake-Search. Later snapshot field support is labeled by version.
decision:
  question: Will a change in the source show up immediately?
  answer: The view is read-only. Refresh it after the source files change. For a self-managed [Snapshot](../data-lifecycle/snapshot.md), point the refresh at a newer snapshot. For a Zilliz Cloud Dedicated source, refresh the same collection URI to pick up later writes.
  evidence: [external-read-test, external-snapshot-source, snapshot-external-view, external-cloud-source]
review: {status: reviewed against sources, date: "2026-12-02", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [external-formats, external-schema, external-snapshot-mapping, external-snapshot-field, external-snapshot-source, external-snapshot-storage, external-read-test, external-cloud-source, external-cloud-formats, external-cloud-limits, snapshot-external-view, snapshot-capture, import-managed, import-guide]
relationships:
  - id: external-collection-snapshot
    predicate: reads_snapshot_from
    target: snapshot
    explanation: An external collection can use a snapshot of a regular StorageV3 collection as its source.
    condition: To include recent writes, wait for the source flush to finish before taking the snapshot.
    scope: Snapshot-backed reads in self-managed Milvus.
    evidence: [external-snapshot-source, external-snapshot-storage, snapshot-capture, snapshot-external-view]
    review: {status: reviewed against sources, date: "2026-12-02", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: external-collection-bulk-import
    predicate: compare_with
    target: bulk-import
    explanation: Import copies rows into a writable managed collection. An external collection keeps a read-only reference to the source data.
    condition: Choose Import if the destination must own and update its copy of the rows.
    scope: Choosing how to serve data from files.
    evidence: [import-managed, import-guide, snapshot-external-view, external-cloud-limits]
    review: {status: reviewed against sources, date: "2026-12-02", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: external-collection-primary-key
    predicate: uses_key
    target: primary-key
    explanation: File-backed external collections use a virtual primary key. A self-managed milvus-table target can also map a compatible source primary key as its own.
    condition: With a virtual key, map the source ID as an ordinary field to filter by its original value.
    scope: Primary key choices in the 3.0.6 server.
    evidence: [external-schema, external-snapshot-field]
    review: {status: reviewed against sources, date: "2026-12-02", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: external-collection-struct-array
    predicate: exclusive_with
    target: struct-array
    explanation: Milvus 3.0.6 rejects StructArray fields in an external schema.
    condition: From 3.0.7, a milvus-table snapshot can expose selected children of a mapped source struct.
    scope: StructArray support in snapshot-backed external collections.
    evidence: [external-schema, snapshot-external-view]
    review: {status: reviewed against sources, date: "2026-12-02", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: external-collection-query
    predicate: affects_results_of
    target: query
    explanation: Query reads rows from the external collection’s last successful refresh.
    condition: After refreshing, query a known source ID to confirm which version of a row is visible.
    scope: Verifying data visibility after a refresh.
    evidence: [external-read-test, external-cloud-source, snapshot-external-view]
    review: {status: reviewed against sources, date: "2026-12-02", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
  - id: external-collection-load-collection
    predicate: requires
    target: load-collection
    explanation: In self-managed Milvus, load the indexed external collection before searching or querying it.
    condition: Wait for the initial refresh to finish so there are source segments to read.
    scope: First read of an external collection in self-managed Milvus.
    evidence: [external-read-test, snapshot-external-view]
    review: {status: reviewed against sources, date: "2026-12-02", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
---

<!-- qrh:intro:start -->
# External collection

Released 3.0.6

Searches and queries data that stays in source files, a table, or a Milvus snapshot.

## Will a change in the source show up immediately?

The view is read-only. Refresh it after the source files change. For a self-managed [Snapshot](../data-lifecycle/snapshot.md), point the refresh at a newer snapshot. For a Zilliz Cloud Dedicated source, refresh the same collection URI to pick up later writes.

[Refresh, index, load, query and search in the REST tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/restful_client_v2/testcases/test_external_collection_operations.py#L1094-L1136) · [Snapshot source validation and field ID alignment](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/rootcoord/create_collection_task.go#L519-L566) · [Snapshot-backed external collections](https://milvus.io/docs/snapshot-use-cases.md#data-processing-with-external-collections) · [Use a Dedicated collection as a Zilliz Cloud source](https://docs.zilliz.com/docs/use-collection-from-a-dedicated-cluster-as-data-source)
<!-- qrh:intro:end -->

## Limits

### Supported source formats

| Format | What to point to |
| --- | --- |
| `parquet` | A folder of Parquet files. |
| `vortex` | A folder of Vortex columnar files. Zilliz Cloud documents version 0.56.0. |
| `lance-table` | The root of a Lance dataset containing its version metadata and data directories. |
| `iceberg-table` | The Apache Iceberg table metadata JSON file. Supply the Iceberg `snapshot_id` for the version to read. |
| `milvus-table` | The snapshot metadata JSON in self-managed Milvus, or a Dedicated collection URI in Zilliz Cloud. |

For the first four sources on Zilliz Cloud, use a path on an external volume. CSV, JSON row files and NumPy files are inputs for [Import](../operations/bulk-import.md). The JSON files named in the table describe snapshots or tables. [External format names accepted in 3.0.6](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/externalspec/external_spec_test.go#L46-L65) · [Zilliz Cloud external source paths and formats](https://docs.zilliz.com/docs/create-external-collection) · [Milvus file import](https://milvus.io/docs/import-data.md)

### Read from a Milvus snapshot

1. **Choose the capture point.** Use a regular collection written with StorageV3. To include the latest writes, pause writes, flush and wait for completion, then take the snapshot. Use `describe_snapshot` to locate its metadata JSON in object storage. A snapshot of another external collection is ineligible. [StorageV3 snapshot manifest requirement](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/storagev2/packed/milvus_table.go#L33-L43) · [Snapshot source validation and field ID alignment](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/rootcoord/create_collection_task.go#L519-L566) · [Milvus snapshot workflow](https://milvus.io/docs/snapshot-use-cases.md#data-processing-with-external-collections)
2. **Map the fields.** Set `external_source` to the full snapshot metadata URI and `external_spec.format` to `milvus-table`. Use `external_field` to map each required source field once by name. Match its type, vector dimension and nullability. A compatible source primary key can be the target key, or it can be an ordinary mapped column when the target uses a virtual key. [Required snapshot field mappings](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L2934-L2997) · [Snapshot primary key and field definition matching](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L3204-L3237)
3. **Make the view readable.** Submit `refresh_external_collection` and wait for the job to complete. Create the target vector index, load the collection, then search or query. The snapshot reader applies captured deletes. Keep the snapshot and its referenced files available for as long as the view needs them. [Milvus snapshot workflow](https://milvus.io/docs/snapshot-use-cases.md#data-processing-with-external-collections) · [Refresh, index, load, query and search in the REST tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/restful_client_v2/testcases/test_external_collection_operations.py#L1094-L1136)

**Version boundary.** The 3.0.6 external schema rejects both StructArray and dynamic fields. Starting in 3.0.7, a snapshot-backed target can map a source StructArray parent and select a subset of its children. If the source enables dynamic fields, enable them on the target to expose the hidden $meta column automatically. [External schema and primary key restrictions](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L2716-L2783) · [Milvus snapshot workflow](https://milvus.io/docs/snapshot-use-cases.md#data-processing-with-external-collections)

### Read from a Dedicated collection on Zilliz Cloud

- **Check placement and access.** This path requires Enterprise SaaS on AWS. Use a regular collection on a Dedicated cluster compatible with Milvus 3.0.x. The target Lake-Search database must share the source project and region. Use the project endpoint, a query cluster and an API key with source read and target read/write access. [Use a Dedicated collection as a Zilliz Cloud source](https://docs.zilliz.com/docs/use-collection-from-a-dedicated-cluster-as-data-source)
- **Bind the source by name.** Use the SDK or REST API. Supply the lowercase URI with the instance ID, database and collection, for example **milvus://source-instance/default/products**. Map fields by source name. Cloud defaults to `milvus-table` for this URI and handles the snapshot binding. Omit `snapshot_id` and `extfs`. [Use a Dedicated collection as a Zilliz Cloud source](https://docs.zilliz.com/docs/use-collection-from-a-dedicated-cluster-as-data-source) · [Zilliz Cloud external source paths and formats](https://docs.zilliz.com/docs/create-external-collection)
- **Refresh before reading.** Define the target index and trigger a refresh. Poll for `RefreshCompleted` or inspect `RefreshFailed`. A later refresh can reuse the same URI to pick up changes. Wait for the current job to finish before submitting another. [Use a Dedicated collection as a Zilliz Cloud source](https://docs.zilliz.com/docs/use-collection-from-a-dedicated-cluster-as-data-source) · [Zilliz Cloud external collection limits](https://docs.zilliz.com/docs/external-collection-limits)
- **Write to the source.** The external target is read-only. Insert, Upsert, Delete and Import are unavailable there. For a file-backed target, use a mapped business ID for lookups. Cloud supplies the row key and does not enforce uniqueness of source IDs. [Zilliz Cloud external collection limits](https://docs.zilliz.com/docs/external-collection-limits) · [External schema and primary key restrictions](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L2716-L2783)

## Example

A validation team wants to reproduce Monday’s product search after a price changes on Tuesday. In self-managed Milvus, it keeps Monday’s snapshot and points a read-only collection at its metadata. Filtering on the mapped product ID returns Monday’s price. To verify Tuesday’s change, the team takes a new snapshot, refreshes against its metadata URI and repeats the query. With a Dedicated source in Zilliz Cloud, the team can pick up Tuesday’s price by refreshing the existing collection URI.

<!-- qrh:connections:start -->
## Connections

- **Can read from →** [Snapshot](../data-lifecycle/snapshot.md)

  An external collection can use a snapshot of a regular StorageV3 collection as its source. To include recent writes, wait for the source flush to finish before taking the snapshot.

  [Snapshot source validation and field ID alignment](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/rootcoord/create_collection_task.go#L519-L566) · [StorageV3 snapshot manifest requirement](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/storagev2/packed/milvus_table.go#L33-L43) · [Released capture boundary](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/handler.go#L759-L811) · [Snapshot-backed external collections](https://milvus.io/docs/snapshot-use-cases.md#data-processing-with-external-collections)

- **Compare with →** [Import](../operations/bulk-import.md)

  Import copies rows into a writable managed collection. An external collection keeps a read-only reference to the source data. Choose Import if the destination must own and update its copy of the rows.

  [Import rejects external collection targets](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/impl.go#L6212-L6220) · [Milvus file import workflow](https://milvus.io/docs/import-data.md) · [Snapshot-backed external collections](https://milvus.io/docs/snapshot-use-cases.md#data-processing-with-external-collections) · [Zilliz Cloud external collection limits](https://docs.zilliz.com/docs/external-collection-limits)

- **Uses →** [Primary key](identity/primary-key.md)

  File-backed external collections use a virtual primary key. A self-managed milvus-table target can also map a compatible source primary key as its own. With a virtual key, map the source ID as an ordinary field to filter by its original value.

  [External schema and primary key restrictions](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L2716-L2783) · [Snapshot primary key and field definition matching](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L3204-L3237)

- **Mutually exclusive with →** [StructArray](../data-types/struct-array.md)

  Milvus 3.0.6 rejects StructArray fields in an external schema. From 3.0.7, a milvus-table snapshot can expose selected children of a mapped source struct.

  [External schema and primary key restrictions](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L2716-L2783) · [Snapshot-backed external collections](https://milvus.io/docs/snapshot-use-cases.md#data-processing-with-external-collections)

- **Changes results of →** [Query](../operations/query.md)

  Query reads rows from the external collection’s last successful refresh. After refreshing, query a known source ID to confirm which version of a row is visible.

  [Refresh, index, load, query and search in the REST tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/restful_client_v2/testcases/test_external_collection_operations.py#L1094-L1136) · [Use a Dedicated collection as a Zilliz Cloud source](https://docs.zilliz.com/docs/use-collection-from-a-dedicated-cluster-as-data-source) · [Snapshot-backed external collections](https://milvus.io/docs/snapshot-use-cases.md#data-processing-with-external-collections)

- **Requires →** [Load collection](../data-lifecycle/load-collection.md)

  In self-managed Milvus, load the indexed external collection before searching or querying it. Wait for the initial refresh to finish so there are source segments to read.

  [Refresh, index, load, query and search in the REST tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/restful_client_v2/testcases/test_external_collection_operations.py#L1094-L1136) · [Snapshot-backed external collections](https://milvus.io/docs/snapshot-use-cases.md#data-processing-with-external-collections)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-12-02.

- [External format names accepted in 3.0.6](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/externalspec/external_spec_test.go#L46-L65)
- [External schema and primary key restrictions](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L2716-L2783)
- [Required snapshot field mappings](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L2934-L2997)
- [Snapshot primary key and field definition matching](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L3204-L3237)
- [Snapshot source validation and field ID alignment](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/rootcoord/create_collection_task.go#L519-L566)
- [StorageV3 snapshot manifest requirement](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/storagev2/packed/milvus_table.go#L33-L43)
- [Refresh, index, load, query and search in the REST tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/restful_client_v2/testcases/test_external_collection_operations.py#L1094-L1136)
- [Use a Dedicated collection as a Zilliz Cloud source](https://docs.zilliz.com/docs/use-collection-from-a-dedicated-cluster-as-data-source)
- [Zilliz Cloud external source paths and formats](https://docs.zilliz.com/docs/create-external-collection)
- [Zilliz Cloud external collection limits](https://docs.zilliz.com/docs/external-collection-limits)
- [Snapshot-backed external collections](https://milvus.io/docs/snapshot-use-cases.md#data-processing-with-external-collections)
- [Released capture boundary](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/datacoord/handler.go#L759-L811)
- [Import rejects external collection targets](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/impl.go#L6212-L6220)
- [Milvus file import workflow](https://milvus.io/docs/import-data.md)
<!-- qrh:sources:end -->
