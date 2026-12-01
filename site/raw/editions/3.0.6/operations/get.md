---
id: "get"
parent: "operations"
kind: "leaf"
title: "Get"
summary: "Fetches entities by known primary keys."
edition: "3.0.6"
aliases: ["fetch by id", "find by primary key", "lookup", "get by key"]
applicability: "A loaded collection or partition, with keys of the collection’s primary-field type."
decision:
  question: Can I fetch a product if I only know its category?
  answer: Get needs one or more known primary keys in a loaded collection. Use [Query](query.md) to select
    products by category. Specify the fields you want returned in either case.
  evidence:
    - get-query
    - get-fields
    - query-scalars
    - query-unloaded
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [query-scalars, "query-guide", "get-fields", "get-query", "query-unloaded"]
relationships:
  - id: "get-uses-primary-key"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "uses_key"
    target: "primary-key"
    explanation: "The request supplies the keys to retrieve."
    condition: "Use the type of the collection’s primary field."
    scope: "Get requests."
    evidence: ["get-fields", "pk-validation"]
  - id: "get-requires-load"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "requires"
    target: "load-collection"
    explanation: "Get reads the requested entities through Query."
    condition: "The target data must be loaded in this release."
    scope: "Released 3.0.6 point lookups."
    evidence: ["get-query", "query-unloaded"]
  - id: get-compares-query
    predicate: compare_with
    target: query
    explanation: Get selects rows by known primary keys. Query can select them by a condition on another loaded field.
    condition: Choose the operation based on whether you already know the keys.
    scope: Reads from a loaded collection.
    evidence:
      - get-fields
      - get-query
      - query-scalars
    review:
      status: reviewed against sources
      date: 2026-11-30
      revision: 63100f8f5b4b675a12fe78fc9673b005ee318731
---

<!-- qrh:intro:start -->
# Get

Released 3.0.6

Fetches entities by known primary keys.

## Can I fetch a product if I only know its category?

Get needs one or more known primary keys in a loaded collection. Use [Query](query.md) to select products by category. Specify the fields you want returned in either case.

[Released Get delegation to Query](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/milvusclient/read.go#L427-L429) · [Released Get projection test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L4714-L4750) · [Released scalar-filter Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L1608-L1660) · [Released unloaded Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L4416-L4444)
<!-- qrh:intro:end -->


## Limits

- **Key input.** Use the known ID or IDs. Use Query when selection depends on a condition about another field.
- **Projection.** Specify `output_fields` for the fields the application needs.
- **Read scope.** Lookups follow the collection’s load and visibility rules.

## Example

A search result contains the ID of product 42.

| Need | Operation |
| --- | --- |
| Read product 42’s title and price | Get with the known ID and those output fields |
| Find all products priced below a threshold | Query with a scalar filter |

<!-- qrh:connections:start -->
## Connections

- **Uses →** [Primary key](../collections-schema/identity/primary-key.md)

  The request supplies the keys to retrieve. Use the type of the collection’s primary field.

  [Released Get projection test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L4714-L4750) · [Released primary-field validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L798)

- **Requires →** [Load collection](../data-lifecycle/load-collection.md)

  Get reads the requested entities through Query. The target data must be loaded in this release.

  [Released Get delegation to Query](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/milvusclient/read.go#L427-L429) · [Released unloaded Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L4416-L4444)

- **Compare with →** [Query](query.md)

  Get selects rows by known primary keys. Query can select them by a condition on another loaded field. Choose the operation based on whether you already know the keys.

  [Released Get projection test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L4714-L4750) · [Released Get delegation to Query](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/milvusclient/read.go#L427-L429) · [Released scalar-filter Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L1608-L1660)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Released scalar-filter Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L1608-L1660)
- [Query guide](https://milvus.io/docs/get-and-scalar-query.md)
- [Released Get projection test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L4714-L4750)
- [Released Get delegation to Query](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/milvusclient/read.go#L427-L429)
- [Released unloaded Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_query.py#L4416-L4444)
<!-- qrh:sources:end -->
