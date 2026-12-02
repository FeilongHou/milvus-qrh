---
id: "load-collection"
parent: "data-lifecycle"
kind: "leaf"
title: "Load collection"
summary: "Makes collection indexes and fields available for reads."
edition: "3.0.6"
aliases: ["load", "loaded collection", "load fields", "collection not loaded", "release collection"]
applicability: "Collections prepared for Search, Query, Get or a write that reads existing rows."
decision:
  question: Can I leave a filter field out of the load?
  answer: Include every field that [Query](../operations/query.md) will filter or return. A selective load
    also needs the primary key, at least one indexed vector field, and any partition or clustering key.
  evidence:
    - load-fields
    - load-indexes
    - query-unloaded
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: ["load-guide", "load-indexes", "load-fields", "query-unloaded", "search-unloaded"]
relationships: []
---

<!-- qrh:intro:start -->
# Load collection

Released 3.0.6

Makes collection indexes and fields available for reads.

## Can I leave a filter field out of the load?

Include every field that [Query](../operations/query.md) will filter or return. A selective load also needs the primary key, at least one indexed vector field, and any partition or clustering key.

[Released selective-loading validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/metacache/meta_cache.go#L295-L329) · [Released load and index requirements](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L3248-L3298) · [Released unloaded Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L4416-L4444)
<!-- qrh:intro:end -->


## Limits

- **Index first.** The release checks that loaded vector fields have indexes.
- **Selective loading.** A nonempty `load_fields` selection must include the primary field, at least one vector field and any partition or clustering key. Load fields that readers need to filter or return.
- **Readiness.** Wait for a loaded state before sending reads. A common unloaded-collection error indicates a readiness problem.

## Example

A collection has one embedding field and a category used by filters.

| Load selection | What you can do |
| --- | --- |
| Primary key, embedding and category | Search with a category filter |
| Primary key and embedding | Search by vector. Include category in the loaded scope for category filtering |

<!-- qrh:connections:start -->
## Connections

- **Used by →** [External collection](../collections-schema/external-collection.md)

  In self-managed Milvus, load the indexed external collection before searching or querying it. Wait for the initial refresh to finish so there are source segments to read.

  [Refresh, index, load, query and search in the REST tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/restful_client_v2/testcases/test_external_collection_operations.py#L1094-L1136) · [Snapshot-backed external collections](https://milvus.io/docs/snapshot-use-cases.md#data-processing-with-external-collections)

- **Can load fields indexed with →** [AUTOINDEX](../indexes-retrieval/autoindex.md)

  An AUTOINDEX on a vector field satisfies the index requirement for loading that field. Each vector field included in the load needs its own index.

  [Vector index selection by field type](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task_index.go#L358-L393) · [Released load and index requirements](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L3248-L3298)

- **Makes rows readable after →** [Import](../operations/bulk-import.md)

  Load the indexed collection to read the newly imported rows. If it was already loaded, a load refresh can bring in the new segments. This step is for reading the results after the job completes.

  [Visibility before commit and after a load refresh](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/integration/import/2pc_import_test.go#L393-L430) · [Released load and index requirements](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L3248-L3298) · [Milvus file import workflow](https://milvus.io/docs/import-data.md)

- **Used by →** [Delete](../operations/delete.md)

  Delete reads the collection to identify keys for a general filter. Direct primary-key deletes can proceed without that read.

  [Released Delete dispatch](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_delete.go#L470-L487) · [Released expression Delete read path](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_delete.go#L643-L699) · [Released primary-key Delete paths](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_delete.go#L702-L757)

- **Used by →** [Get](../operations/get.md)

  Get reads the requested entities through Query. The target data must be loaded in this release.

  [Released Get delegation to Query](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/milvusclient/read.go#L427-L429) · [Released unloaded Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L4416-L4444)

- **Used by →** [Query](../operations/query.md)

  Query reads matching rows and their requested fields. Filter and output fields must be available in the loaded scope.

  [Released unloaded Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L4416-L4444) · [Released selective-loading validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/metacache/meta_cache.go#L295-L329)

- **Used by →** [Search](../operations/search.md)

  A vector Search reads from loaded segments. Load the indexed vector field and any fields used by the request.

  [Released Search loading test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_load.py#L79-L122) · [Released load and index requirements](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L3248-L3298)

- **Used by →** [Upsert](../operations/upsert.md)

  Milvus reads existing entities in full AutoID and partial Upsert. An ordinary full Upsert with AutoID off can proceed unloaded.

  [Released Upsert mode routing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L317-L373)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Load and release guide](https://milvus.io/docs/load-and-release.md)
- [Released load and index requirements](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L3248-L3298)
- [Released selective-loading validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/metacache/meta_cache.go#L295-L329)
- [Released unloaded Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L4416-L4444)
- [Released Search loading test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_search_load.py#L79-L122)
<!-- qrh:sources:end -->
