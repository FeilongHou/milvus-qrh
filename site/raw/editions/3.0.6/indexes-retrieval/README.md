---
id: indexes-retrieval
parent: milvus
kind: branch
title: Indexes & retrieval
summary: Explore how Milvus indexes fields, evaluates filters and ranks search results.
edition: "3.0.6"
---

<!-- qrh:intro:start -->
# Indexes & retrieval

Released 3.0.6

Explore how Milvus indexes fields, evaluates filters and ranks search results.
<!-- qrh:intro:end -->

<!-- qrh:children:start -->
- [AUTOINDEX](autoindex.md) — Lets Milvus or Zilliz Cloud choose how to index a field. The vector metric still determines what counts as a close match.
- [BM25 function](bm25-function.md) — Ranks documents by the terms they share with a text query. Milvus analyzes the text and builds the sparse representation locally.
- [Expression Cache](expression-result-cache.md) — A QueryNode can reuse a bitmap that records which rows in a segment satisfy a filter.
<!-- qrh:children:end -->
