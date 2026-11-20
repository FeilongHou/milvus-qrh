# Editorial inventory

Reviewed November 20, 2026. Milestones A and B publish the 14 leaves shown below. The remaining inventory is the starting point for branch-by-branch source review.

| Branch | 3.0.6 reviewed | 3.0.6 queued | Master preview reviewed |
| --- | ---: | ---: | ---: |
| Data types | 2 | 23 | 0 |
| Collections & schema | 1 | 18 | 0 |
| Operations | 6 | 0 | 1 |
| Indexes & retrieval | 0 | 127 | 0 |
| Data lifecycle | 4 | 15 | 0 |
| Deploy & operate | 0 | 79 | 0 |
| Tools & integrations | 0 | 137 | 0 |
| **Total** | **13** | **399** | **1** |

Counts are distinct capability IDs within each edition and owner branch, limited to `reviewed` and `queued` rows. The released inventory currently scopes 412 capabilities. A queued row records an editorial candidate. Availability at the release pin, grouping under a canonical ID, and the need for a dedicated leaf are decisions for the branch review. Preview coverage counts the reviewed change only.

## Source coverage

| Source | Input | Coverage |
| --- | --- | --- |
| English docs and administration menu | 534 unique items at the docs revision in the edition register | 549 rows after splitting combined guides. All navigation, reference and exclusion entries have a disposition. |
| Public field types | Go field enum at the server tag | 22 enum entries, including TIMESTAMPTZ and FLOAT_VECTOR, alternative vector representations and placeholder or legacy values. |
| Public API surface | Go client and REST v2 router at the server tag | 130 exported Go Client methods and 113 REST v2 registrations. The operation rows map to the pilot leaf. Other surface variants carry a provisional owner. |
| Public feature designs | Markdown under the pinned server design directory | 100 source rows filed as design references. Release code or tests establish implementation. |
| Release notes | GitHub tag and versioned docs | 3.0.6 has a placeholder body on GitHub. The public docs page starts at 3.0.5. |
| Preview | PR #55392 and master merge | One reviewed capability. The preview page links to the merged implementation, config, tests and design. |

The [coverage register](coverage.yaml) records source identity, edition, feature ID, owner, status, evidence and the reason for any deferral or exclusion. Duplicate capability IDs across source rows let one page own a capability. `reference` retains cross-cutting docs, examples, SDK and REST variants, navigation groups and design intent. `excluded` marks orientation and project information. Defaults, nullable fields, AutoID, Load and Release, Get and Query, the two TTL modes, and dense vector representations have separate ownership rows.

The API inventory covers the Go client and server REST v2 registrations at the selected pin. Complete cross-SDK coverage, API-only capability triage and feature-by-feature release availability remain editorial work. The published A–Z and machine catalog contain reviewed articles. [Pinned English menu](https://github.com/milvus-io/milvus-docs/blob/5ebef9550ec61c95e347e6bd958199f2c61e3de5/site/en/menuStructure/en.json) · [Versioned release notes](https://milvus.io/docs/release_notes.md) · [GitHub release tag](https://github.com/milvus-io/milvus/releases/tag/v3.0.6)

## Source findings

- **Upsert with AutoID.** The live guide describes allocating a new ID on full Upsert and rejecting a missing key in partial Upsert. In the pinned 3.0.6 tests, existing keys survive and insertable missing rows receive a new key. The handbook follows the tag. The guide also describes loading as a general prerequisite. The 3.0.6 implementation skips the read stage for full Upsert with AutoID off. [Live Upsert guide](https://milvus.io/docs/upsert-entities.md) · [Released full AutoID test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert_test.go#L2932-L2966) · [Released partial AutoID test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert_test.go#L4076-L4118) · [Released mode routing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L317-L373)
- **Expiry timing.** The guide describes immediate expiry. The released Search tests retry while waiting for the result to exclude an expired row. The handbook describes the read behavior and leaves the exact wall-clock cutoff unquantified. [TTL guide](https://milvus.io/docs/set-collection-ttl.md) · [Released Search tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1200-L1301)
- **Master auto-load.** PR #55392 merged on November 19 at `20746425a1e56f7b12709dc64a4b871cb8be338d`. The merged change enables the read stage of certain writes to load a collection when `proxy.enableAutoLoad` is enabled. The release tag lacks the property and equivalent write handling. Upstream tests use mocks for coordinator, query and WAL behavior. The QRH review read the code and tests. [Merged PR](https://github.com/milvus-io/milvus/pull/55392) · [Master tests](https://github.com/milvus-io/milvus/blob/20746425a1e56f7b12709dc64a4b871cb8be338d/internal/proxy/dml_auto_load_test.go#L153-L238)
