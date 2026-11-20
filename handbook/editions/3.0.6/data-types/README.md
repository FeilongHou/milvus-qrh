---
id: data-types
parent: "milvus"
kind: branch
title: Data types
summary: Field types and their limits.
edition: "3.0.6"
groups:
  - title: Time, text and location
    topics: [timestamptz, varchar, text, geometry]
  - title: Booleans and numbers
    topics: [boolean, int8, int16, int32, int64, float, double]
  - title: Arrays and documents
    topics: [array, struct-array, json]
  - title: Vectors
    topics: [float-vector, float16-vector, bfloat16-vector, int8-vector, binary-vector, sparse-vector]
---

<!-- qrh:intro:start -->
# Data types

Released 3.0.6

Field types and their limits.
<!-- qrh:intro:end -->

<!-- qrh:children:start -->
## Time, text and location

- [TIMESTAMPTZ](timestamptz.md) — An absolute timestamp stored as UTC at microsecond precision.
- [VARCHAR](varchar.md) — Stores a string under a schema-defined UTF-8 byte limit.
- [TEXT](text.md) — Stores long source text that can be returned or analyzed for retrieval.
- [GEOMETRY](geometry.md) — Stores shapes such as points, lines and polygons for spatial filters.

## Booleans and numbers

- [BOOL](boolean.md) — Stores a true or false value.
- [INT8](int8.md) — Stores one signed integer from −128 to 127.
- [INT16](int16.md) — Stores one signed integer from −32,768 to 32,767.
- [INT32](int32.md) — Stores a signed 32-bit integer.
- [INT64](int64.md) — Stores a signed 64-bit integer and can serve as a primary key.
- [FLOAT](float.md) — Stores one 32-bit floating-point number.
- [DOUBLE](double.md) — Stores one 64-bit floating-point number.

## Arrays and documents

- [ARRAY](array.md) — Stores an ordered list of values of one declared scalar type.
- [StructArray](struct-array.md) — Stores an ordered list of records with the same declared subfields.
- [JSON](json.md) — Stores a document whose keys and value types can vary by row.

## Vectors

- [FLOAT_VECTOR](float-vector.md) — Stores a fixed-length dense vector of 32-bit floating-point values.
- [FLOAT16_VECTOR](float16-vector.md) — Stores a fixed-length dense vector of binary16 values.
- [BFLOAT16_VECTOR](bfloat16-vector.md) — Stores a fixed-length dense vector of bfloat16 values.
- [INT8_VECTOR](int8-vector.md) — Stores a fixed-length embedding of signed bytes.
- [BINARY_VECTOR](binary-vector.md) — Stores a fixed-length packed bit vector.
- [SPARSE_FLOAT_VECTOR](sparse-vector.md) — Stores sparse coordinates with non-negative float32 weights.
<!-- qrh:children:end -->
