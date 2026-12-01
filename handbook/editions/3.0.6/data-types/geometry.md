---
id: "geometry"
parent: "data-types"
kind: "leaf"
title: "GEOMETRY"
summary: "Stores shapes such as points, lines and polygons for spatial filters."
edition: "3.0.6"
aliases: ["geometry field", "spatial", "geospatial", "WKT", "WKB", "RTREE"]
applicability: "A field for storing geographic or planar shapes and evaluating spatial predicates."
decision:
  question: Can I send a latitude–longitude pair as two numbers?
  answer: Supply a shape in Well-Known Text. For a geographic point, give longitude first, then latitude. A
    reversed pair can describe a different place and change whether a spatial
    [Query](../operations/query.md) includes the row.
  evidence:
    - type-geometry-write
    - type-geometry-query
    - geometry-guide
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: ["geometry-guide", "types-enum", "type-geometry-write", "type-geometry-query"]
relationships:
  - id: "geometry-filters-query"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "filterable_by"
    target: "query"
    explanation: "Query can select rows by a spatial predicate on a GEOMETRY field."
    condition: "For a point-in-area test, give ST_WITHIN a valid polygon."
    scope: "Spatial filters."
    evidence: ["type-geometry-query"]
---

<!-- qrh:intro:start -->
# GEOMETRY

Released 3.0.6

Stores shapes such as points, lines and polygons for spatial filters.

## Can I send a latitude–longitude pair as two numbers?

Supply a shape in Well-Known Text. For a geographic point, give longitude first, then latitude. A reversed pair can describe a different place and change whether a spatial [Query](../operations/query.md) includes the row.

[Released WKT validation and storage conversion](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1058-L1089) · [Released spatial Query with RTREE test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_geometry.py#L1038-L1059) · [GEOMETRY guide](https://milvus.io/docs/geometry-field.md)
<!-- qrh:intro:end -->

## Limits

- **Write format.** Use Well-Known Text for input. Milvus validates it and converts it to Well-Known Binary for storage. Invalid WKT is rejected.
- **Filtering.** Use a geometry predicate such as `ST_WITHIN`. For longitude and latitude coordinates, put longitude first.
- **Indexing.** The release covers spatial Query with an `RTREE` index. Geometry is a scalar field.

## Example

A catalog stores pickup locations as points and filters them by a service area.

| Point position | Result of the spatial filter |
| --- | --- |
| Inside the service polygon | Matches |
| Outside the service polygon | Excluded |

<!-- qrh:connections:start -->
## Connections

- **Can filter with →** [Query](../operations/query.md)

  Query can select rows by a spatial predicate on a GEOMETRY field. For a point-in-area test, give ST_WITHIN a valid polygon.

  [Released spatial Query with RTREE test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_geometry.py#L1038-L1059)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [GEOMETRY guide](https://milvus.io/docs/geometry-field.md)
- [Released type identifiers](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/entity/field.go#L168-L215)
- [Released WKT validation and storage conversion](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1058-L1089)
- [Released spatial Query with RTREE test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_geometry.py#L1038-L1059)
<!-- qrh:sources:end -->
