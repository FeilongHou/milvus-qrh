---
id: "varchar"
parent: "data-types"
kind: "leaf"
title: "VARCHAR"
summary: "Stores a string under a schema-defined UTF-8 byte limit."
edition: "3.0.6"
aliases: ["string", "var char", "string field", "max_length", "short string"]
applicability: "A string field with max_length. It can serve as the primary field of a managed collection."
decision:
  question: Does a four-character label fit a four-byte field?
  answer: Count UTF-8 bytes. Four ASCII letters fit, while three two-byte characters exceed a `max_length`
    of four. Set a byte budget for application-supplied strings, including a VARCHAR [primary
    key](../collections-schema/identity/primary-key.md).
  evidence:
    - type-varchar-schema
    - type-varchar-write
    - type-primary-types
review: {status: reviewed against sources, date: "2026-11-30", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
sources: ["varchar-guide", "type-varchar-schema", "type-varchar-config", "type-varchar-write", "type-primary-types"]
relationships:
  - id: "varchar-eligible-primary-key"
    review: {status: reviewed against sources, date: "2026-11-20", revision: "63100f8f5b4b675a12fe78fc9673b005ee318731"}
    predicate: "eligible_key_type"
    target: "primary-key"
    explanation: "VARCHAR is one of the two types eligible for the primary field."
    condition: "Declare it as the one primary field and set max_length."
    scope: "Managed collections."
    evidence: ["type-primary-types", "type-varchar-schema"]
---

<!-- qrh:intro:start -->
# VARCHAR

Released 3.0.6

Stores a string under a schema-defined UTF-8 byte limit.

## Does a four-character label fit a four-byte field?

Count UTF-8 bytes. Four ASCII letters fit, while three two-byte characters exceed a `max_length` of four. Set a byte budget for application-supplied strings, including a VARCHAR [primary key](../collections-schema/identity/primary-key.md).

[Released max_length schema validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L287-L316) · [Released VARCHAR length check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1020-L1056) · [Released primary key type check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L786)
<!-- qrh:intro:end -->

## Limits

- **Size.** Set `max_length` in bytes. The released ceiling `proxy.maxVarCharLength` defaults to 65,535. Multibyte characters use more than one byte.
- **Schema type.** Use VARCHAR for bounded identifiers and labels. The server rejects the legacy STRING enum as a schema type.
- **Generated keys.** With VARCHAR AutoID, Milvus generates string-form IDs. The server skips the write-time length check for the AutoID field.

## Example

A category label has a four-byte budget.

| Value | Result |
| --- | --- |
| Four ASCII letters | Fits the field |
| Three accented letters at two UTF-8 bytes each | Exceeds the four-byte budget |

<!-- qrh:connections:start -->
## Connections

- **Can serve as →** [Primary key](../collections-schema/identity/primary-key.md)

  VARCHAR is one of the two types eligible for the primary field. Declare it as the one primary field and set max_length.

  [Released primary key type check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L786) · [Released max_length schema validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L287-L316)

- **Compare with →** [TEXT](text.md)

  TEXT stores long content. VARCHAR has a required byte limit and supports scalar filtering and primary keys. Use field purpose and filtering needs to choose the type.

  [Released VARCHAR length check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1020-L1056) · [Released TEXT filter guard](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/parser/planparserv2/parser_visitor.go#L101-L114) · [Released primary key type check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L786)

- **Can supply input to →** [BM25 function](../indexes-retrieval/bm25-function.md)

  BM25 can tokenize a VARCHAR field and generate a searchable sparse vector. The source field has enable_analyzer enabled.

  [BM25 input and output validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/util/function/validator/validator.go#L149-L186)
<!-- qrh:connections:end -->

<!-- qrh:sources:start -->
## Sources

Reviewed against Milvus 3.0.6 sources on 2026-11-30.

- [VARCHAR guide](https://milvus.io/docs/string.md)
- [Released max_length schema validation](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L287-L316)
- [Released VARCHAR ceiling setting](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/pkg/util/paramtable/component_param.go#L3081-L3087)
- [Released VARCHAR length check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/fieldvalidator/validate_util.go#L1020-L1056)
- [Released primary key type check](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/ddl/util_ddl.go#L766-L786)
<!-- qrh:sources:end -->
