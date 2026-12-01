---
id: timestamptz
parent: data-types
kind: leaf
title: TIMESTAMPTZ
summary: An absolute timestamp stored as UTC at microsecond precision.
edition: "3.0.6"
aliases: [timestamp, timestamp with time zone, time zone, expiry timestamp]
applicability: A field defined in the collection schema.
decision:
  question: Will a timestamp automatically expire a row?
  answer: A timestamp records an instant. For [Entity-level TTL](../data-lifecycle/retention/entity-ttl.md),
    set the managed collection’s `ttl_field` to this field. Its value then supplies that row’s deadline
    for Search and Query.
  evidence:
    - ttl-validation
    - ttl-properties
    - ttl-query
    - ttl-search
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: [ttl-validation, ttl-properties, ttl-query, ttl-search, timestamp-guide, timestamp-normalization, timestamp-input, timestamp-read-timezone, timestamp-output]
relationships: []
---

<!-- qrh:intro:start -->
# TIMESTAMPTZ

Released 3.0.6

An absolute timestamp stored as UTC at microsecond precision.

## Will a timestamp automatically expire a row?

A timestamp records an instant. For [Entity-level TTL](../data-lifecycle/retention/entity-ttl.md), set the managed collection’s `ttl_field` to this field. Its value then supplies that row’s deadline for Search and Query.

[Released field validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L342-L358) · [Released property names](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/common/common.go#L379-L390) · [Released Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1156-L1197) · [Released Search tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1200-L1301)
<!-- qrh:intro:end -->

## Limits

- **Input offset.** An explicit offset fixes the instant. When writing a value without an offset, Milvus uses the collection’s effective `timezone`. [Released input parsing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/timestamptz/timestamptz.go#L48-L98)
- **Returned offset.** Query and Search format returned timestamps in the effective read time zone. A request’s `timezone` can override the collection’s time zone, so the same instant may come back with a different offset. [Released output formatting](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dql/util_dql.go#L540-L576) · [Released timezone precedence test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dql/translate_output_fields_test.go#L949-L990)

## Timestamp example

On 1 May 2025, 04:00 UTC and 12:00 in Shanghai represent the same stored instant. Reading it in New York returns midnight at UTC−04:00.

<!-- qrh:connections:start -->
## Connections

- **Used by →** [Entity-level TTL](../data-lifecycle/retention/entity-ttl.md)

  Its value is the row’s absolute deadline. Applies when the managed collection’s `ttl_field` names this field.

  [Released field validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L342-L358) · [Released property names](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/common/common.go#L379-L390)

- **Clustering support in →** [Compaction changes · Preview · master](../../../preview/data-lifecycle/compaction.md)

  Master can cluster segments by the absolute instants in a TIMESTAMPTZ field. Designate the field as the clustering key on master. Segment pruning for compatible time-range filters also requires queryNode.enableSegmentPrune.

  [Master clustering-key whitelist](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/pkg/util/typeutil/schema.go#L737-L751) · [Master timestamp clustering order test](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datanode/compactor/clustering_compactor_test.go#L1287-L1300) · [Master timestamp clustering design](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/docs/design-docs/design_docs/20261016-timestamptz-clustering-key.md#L11-L30) · [Master segment pruning default](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/configs/milvus.yaml#L840-L844) · [Released clustering-key whitelist](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/typeutil/schema.go#L712-L724)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [Released field validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L342-L358)
- [Released property names](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/common/common.go#L379-L390)
- [Released Query test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1156-L1197)
- [Released Search tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1200-L1301)
- [TIMESTAMPTZ guide](https://milvus.io/docs/timestamptz-field.md)
- [Released UTC conversion](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/timestamptz/timestamptz.go#L116-L124)
- [Released input parsing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/timestamptz/timestamptz.go#L48-L98)
- [Released timezone precedence test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dql/translate_output_fields_test.go#L949-L990)
- [Released output formatting](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dql/util_dql.go#L540-L576)
<!-- qrh:sources:end -->
