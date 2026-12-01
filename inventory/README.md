# Editorial inventory

Updated November 25, 2026. The released edition covers all 20 public field types. Data lifecycle now includes Snapshot and its released relationships with Compaction and both TTL modes.

| Branch | 3.0.6 reviewed | 3.0.6 queued | Master preview reviewed |
| --- | ---: | ---: | ---: |
| Data types | 20 | 0 | 0 |
| Collections & schema | 1 | 18 | 0 |
| Operations | 6 | 0 | 1 |
| Indexes & retrieval | 0 | 127 | 0 |
| Data lifecycle | 5 | 13 | 2 |
| Deploy & operate | 0 | 79 | 0 |
| Tools & integrations | 0 | 137 | 0 |
| **Total** | **32** | **374** | **3** |

Counts are distinct capability IDs within each edition and owner branch, limited to `reviewed` and `queued` rows. The released inventory currently scopes 406 capabilities. A queued row records an editorial candidate. Availability at the release pin, grouping under a canonical ID, and the need for a dedicated leaf are decisions for the branch review. Preview coverage counts the three reviewed topics at the master pin.

## Source coverage

| Source | Input | Coverage |
| --- | --- | --- |
| English docs and administration menu | 534 unique items at the docs revision in the edition register | 549 rows after splitting combined guides. All navigation, reference and exclusion entries have a disposition. |
| Public field types | Go field enum at the server tag | All 20 supported field types have leaves. The server rejects the `None` placeholder and legacy `String` enum in collection schemas. The StructArray article covers `ARRAY_OF_STRUCT` and restricted vector-array subfields. |
| Public API surface | Go client and REST v2 router at the server tag | 130 exported Go Client methods and 113 REST v2 registrations. The operation rows map to the pilot leaf. Other surface variants carry a provisional owner. |
| Public feature designs | Markdown under the pinned server design directory | 100 source rows filed as design references. Release code or tests establish implementation. |
| Release notes | GitHub tag and versioned docs | 3.0.6 has a placeholder body on GitHub. The public docs page starts at 3.0.5. |
| Preview | Master revision `07efc619dc9942bdd9263e5a3cfdad90405aa170` | Read-dependent write auto-load, compaction changes, and snapshot changes, with source and test links at that revision. |

The [coverage register](coverage.yaml) records source identity, edition, feature ID, owner, status, evidence and the reason for any deferral or exclusion. Duplicate capability IDs across source rows let one page own a capability. `reference` retains cross-cutting docs, examples, SDK and REST variants, navigation groups and design intent. `excluded` marks orientation and project information. Defaults, nullable fields, AutoID, Load and Release, Get and Query, the two TTL modes, and dense vector representations have separate ownership rows.

The API inventory covers the Go client and server REST v2 registrations at the selected pin. Complete cross-SDK coverage, API-only capability triage and feature-by-feature release availability remain editorial work. The published A–Z and machine catalog contain reviewed articles. [Pinned English menu](https://github.com/milvus-io/milvus-docs/blob/5ebef9550ec61c95e347e6bd958199f2c61e3de5/site/en/menuStructure/en.json) · [Versioned release notes](https://milvus.io/docs/release_notes.md) · [GitHub release tag](https://github.com/milvus-io/milvus/releases/tag/v3.0.6)

## Source findings

- **Snapshot restore scope.** The public overview describes named same-cluster restore. The 3.0.6 Go client also exposes URI-based `RestoreExternalSnapshot` and `ExportSnapshot`. The pinned server design specifies the provider-side object copy and metadata layout limits for those APIs. [Public overview](https://milvus.io/docs/snapshots.md#limits-and-restrictions) · [Tagged API](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/client/milvusclient/snapshot.go#L122-L194) · [Tagged design](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/docs/design-docs/design_docs/20260609-external-snapshot-export-restore.md#L10-L47)
- **Target-based compaction.** The early design lists target-aware status outside its scope. The reviewed implementation can report an active target as `Executing` even before it has plans. The current snapshot test also keeps a target active while one of its matching segments is protected. [Base design](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/docs/design-docs/design_docs/20260603-target-basecompaction.md#L141-L148) · [Status test](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/compaction/inspector_test.go#L253-L275) · [Snapshot protection test](https://github.com/milvus-io/milvus/blob/07efc619dc9942bdd9263e5a3cfdad90405aa170/internal/datacoord/compaction/targets/reconciler_test.go#L303-L337)
- **Sparse empty input.** The sparse-vector guide says embeddings need a nonzero value. The tagged SINDI IP tests accept an empty query and return no hits. The type sheet scopes this exception to the tested search path. [Sparse vector guide](https://milvus.io/docs/sparse_vector.md) · [Released SINDI tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_sparse_inverted_index.py#L312-L332)
- **Type versus storage.** The StructArray schema, write and limits guides map to a single type page. JSON shredding remains in the Data lifecycle inventory as a storage optimization. [StructArray limits](https://milvus.io/docs/structarray-limits.md) · [JSON shredding](https://milvus.io/docs/json-shredding.md)
- **Upsert with AutoID.** The live guide describes allocating a new ID on full Upsert and rejecting a missing key in partial Upsert. In the pinned 3.0.6 tests, existing keys survive and insertable missing rows receive a new key. The handbook follows the tag. The guide also describes loading as a general prerequisite. The 3.0.6 implementation skips the read stage for full Upsert with AutoID off. [Live Upsert guide](https://milvus.io/docs/upsert-entities.md) · [Released full AutoID test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert_test.go#L2932-L2966) · [Released partial AutoID test](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert_test.go#L4076-L4118) · [Released mode routing](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/internal/proxy/dml/task_upsert.go#L317-L373)
- **Expiry timing.** The guide describes immediate expiry. The released Search tests retry while waiting for the result to exclude an expired row. The handbook describes the read behavior and leaves the exact wall-clock cutoff unquantified. [TTL guide](https://milvus.io/docs/set-collection-ttl.md) · [Released Search tests](https://github.com/milvus-io/milvus/blob/63100f8f5b4b675a12fe78fc9673b005ee318731/tests/python_client/milvus_client/test_milvus_client_ttl.py#L1200-L1301)
- **Master auto-load.** PR #55392 merged on November 19 at `20746425a1e56f7b12709dc64a4b871cb8be338d`. The merged change enables the read stage of certain writes to load a collection when `proxy.enableAutoLoad` is enabled. The release tag lacks the property and equivalent write handling. Upstream tests use mocks for coordinator, query and WAL behavior. The QRH review read the code and tests. [Merged PR](https://github.com/milvus-io/milvus/pull/55392) · [Master tests](https://github.com/milvus-io/milvus/blob/20746425a1e56f7b12709dc64a4b871cb8be338d/internal/proxy/dml_auto_load_test.go#L153-L238)
