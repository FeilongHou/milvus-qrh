---
id: timestamptz
parent: time
kind: leaf
title: TIMESTAMPTZ
summary: TIMESTAMPTZ represents a point in time that Milvus stores in UTC.
edition: "3.0.6"
aliases: [timestamp, timestamp with time zone, time zone, expiry timestamp]
applicability: A field defined in the collection schema.
review: {status: reviewed against sources, date: "2026-11-20"}
sources: [timestamp-guide, field-type, timestamp-normalization, timestamp-offset-test]
relationships: []
---

<!-- qrh:intro:start -->
# TIMESTAMPTZ

Released 3.0.6

TIMESTAMPTZ represents a point in time that Milvus stores in UTC.
<!-- qrh:intro:end -->

## When it matters

Use TIMESTAMPTZ to record when a session began or when it should expire. To make the stored time control when a row drops out of search, name that field in the collection property `ttl_field`.

<!-- qrh:connections:start -->
## Connections

- **Used by →** [Entity-level TTL](../../data-lifecycle/retention/entity-ttl.md)

  Milvus uses the timestamp as that row’s absolute expiration time. The managed collection’s `ttl_field` property names this TIMESTAMPTZ field.

  [Released field validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/task.go#L342-L358) · [Released property names](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/common/common.go#L379-L390)
<!-- qrh:connections:end -->

## Behavior and limits

Noon at UTC+08:00 and 04:00 UTC on the same day represent the same instant. Milvus normalizes both to the same UTC value. Within one collection, several TIMESTAMPTZ fields can record different events. The TTL policy takes its deadlines from the single field named in `ttl_field`.

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-20.

- [TIMESTAMPTZ guide](https://milvus.io/docs/timestamptz-field.md)
- [Released field type](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/field.go#L198-L199)
- [Released UTC conversion](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/timestamptz/timestamptz.go#L116-L124)
- [Released offset test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/timestamptz/timestamptz_test.go#L112-L169)
<!-- qrh:sources:end -->
