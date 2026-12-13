# Vix Packages and Registry Architecture Audit

Audit date: 2026-10-20

Workspace: `vixcpp/vix`, checked-out branch `experimental/http-tls-integration`, root commit `46b71aaa80ed74d5a7da29547a92d0f9a885599a`

CLI submodule: `modules/cli`, commit `631a3d26520405ae635d2ace9fcc78f1ef3cf4d2`, branch `integration/release-dist-1`

The requested branch name was `next`, but this workspace is not on that branch. Findings below describe the actual checkout and pinned CLI revision above. No production service or registry was modified, and no real package was published.

## Executive result

The new CLI has substantial registry-neutral building blocks: a logical Registry ID, configured metadata locations, independently configured trusted signing authorities, signed and digest-bound metadata snapshots, content-addressed package payloads, a lockfile that preserves Registry identity, and local Git dependencies. It does not hard-code the official endpoint or require GitHub in the package-read path.

The verdict on a genuinely interoperable, independent Vix registry today is **PARTIAL**. A third party can configure endpoint and key material and can, in principle, implement the wire/data behavior consumed by this CLI. However, the complete protocol is not published as an independent normative specification; no current-generation registry server implementation was found in this checkout; and the publisher submission path is not joined by tests or demonstrated live infrastructure to the distinct metadata and content read paths. The old `vixcpp/registry` repository describes a JSON/Git-tag Vix2 model, not the new format-1 protocol.

The clearest end-to-end break is: publication submits one base64-embedded canonical package tree to `POST {configured endpoint}/packages` and accepts a small response status, while resolution later expects a signed, static snapshot tree under `metadata/v1/registries/...`, and installation separately expects digest-addressed object bytes under `objects/sha256/...`. The client code defines these contracts independently; it does not prove that a registry stores the submitted bytes, creates the signed metadata snapshot, publishes the object at the content URL, and makes the package visible to clients. The minimum next foundation is a versioned, registry-independent protocol specification plus a controlled reference authority/fixture that implements the publication-to-index-to-object lifecycle and an end-to-end conformance test.

## Scope and evidence conventions

This report inspects the current root checkout, its pinned CLI submodule, tracked documentation/tests, and public web resources reachable during the audit. External live pages were not available through the browser tool at several requested URLs; those are marked unverified, not presumed broken.

Evidence labels:

- **IMPLEMENTED AND TESTED**: implementation has deterministic local test coverage; not a claim of production qualification.
- **IMPLEMENTED BUT UNVERIFIED**: code exists, but the corresponding live/service or whole-workflow behavior was not independently demonstrated.
- **PARTIALLY IMPLEMENTED**: only part of the required capability is implemented or tested.
- **MISSING**: no implementation/evidence found in the inspected revision.
- **INCOMPATIBLE**: existing format/semantics do not match the new Vix package model.
- **EXTERNAL DEPENDENCY**: success depends on a service, deployment, key provisioning, or authority behavior not verified in source/runtime.

## A. Implementation inventory

### CLI command contract and dispatch

The frozen current CLI contract is [docs/VIX_CLI_CONTRACT.md](../../docs/VIX_CLI_CONTRACT.md), section “Package commands.” It defines:

- `vix publish`, no public arguments/options.
- `vix add <publisher>/<package>` with optional logical `--registry` and exact/compatible version.
- Git package addition through `vix add <git-url>` and revision selectors.
- `vix remove` by Registry identity or Git source.
- bare `vix update`, which resolves all declared roots.
- `vix install [--offline]`, which materializes the current lock and does not resolve.

The checked-out CLI implements these in `modules/cli/src/commands/{Publish,Add,Remove,Update,Install}Command.cpp` and `modules/cli/src/project/native/PackageCommandRuntime.cpp`, `NativePackageInstallCommand.cpp`, and `PackagePublication.cpp`. `vix add` and `vix remove` default an omitted Registry ID to the logical ID `vix`; they do not resolve that name to a built-in URL in their parsers.

The CLI command contract is distinct from the old published command pages. For example, [docs/cli/publish.md](../../docs/cli/publish.md), [docs/cli/registry.md](../../docs/cli/registry.md), [docs/cli/search.md](../../docs/cli/search.md), [docs/cli/add.md](../../docs/cli/add.md), and [docs/cli/install.md](../../docs/cli/install.md) still describe `vix.json`, `vix registry sync`, `vix search`, Git tags, registry PRs, global install, and legacy version/range syntax. Those examples are not accurate instructions for this CLI contract and conflict with it. The old pages are evidence of Vix2-era behavior, not authority for current code.

### Package identity and manifest

The semantic model is in `modules/cli/include/vix/cli/project/native/Models.hpp`:

`RegistryPackageIdentity = (registry, publisher, name)`; a registry release adds a SemVer `Version`. Registry ID is therefore part of package identity, not just a transport endpoint. Git packages instead use normalized repository identity plus a resolved commit.

`TomlParser.cpp` parses and serializes `vix.toml`, `vix.package.toml`, and `vix.lock`. For a publishable Registry package, the contract is format 1 and contains:

```toml
format = 1

[package]
source = "registry"
registry = "example"
publisher = "acme"
name = "widget"
version = "1.2.3"

[integration]
type = "native-vix"
include-roots = ["include"]

[[exports]]
name = "widget"
project-target = "widget"
```

The package identity and version are read from `[package]`; the Registry ID selects publication routing. `Validation.cpp::validate_package_contract` requires a supported format, syntactically valid Registry/publisher/name/version, at least one export, valid integration/export mapping, and valid dependency declarations. Package paths are separately checked. There are no required `description`, keywords, repository URL, license, platform, minimum C++ standard, README path, or maintainer fields in this publish contract. No Git repository, pushed tag, or immutable Git commit is required by `prepare_package_publication`.

### Publication

`modules/cli/src/commands/PublishCommand.cpp` dispatches directly to `run_native_publish_command` in `PackagePublication.cpp`.

`prepare_package_publication`:

1. Resolves the supplied/current package directory and requires regular `vix.package.toml`.
2. Parses and validates the contract and requires a Registry identity (Git-only package contracts are not publishable).
3. Validates declared package paths.
4. Collects the package tree, excluding `.git` and `.vix`, rejecting unsupported filesystem entries, and canonicalizes it using P10O content encoding.
5. Produces a `sha256:` canonical content ID plus serialized contract and canonical content bytes.

`run_native_publish_command` loads user publishing configuration from `VIX_PUBLISH_CONFIG`, otherwise `$XDG_CONFIG_HOME/vix/publishing.toml`, otherwise `$HOME/.config/vix/publishing.toml`. Each `[registries.<id>]` table has an HTTPS `endpoint` and `token_env`. The token is read from the named environment variable. The publication endpoint is selected by matching the package manifest Registry ID.

`RequestsPackagePublicationTransport::submit` sends an authenticated HTTPS `POST` to `{endpoint}/packages`, no redirects, with JSON protocol marker `vix-package-publication-v1`, identity, version, contract TOML, `content_id`, and base64 canonical package content. It maps HTTP/status-body outcomes into accepted, same-content duplicate, unauthorized, version conflict, invalid package, digest mismatch, registry error, or transport error. A 2xx body must include a recognized `status`. HTTP 409 is treated as same-content only when its JSON says so; otherwise it is a version conflict. There is no client retry loop or idempotency key visible in this transport. On transport exception it reports failure, even though the server may have accepted the request before the connection failed.

The CLI prints `published publisher/name@version (digest)` only after the endpoint returns `accepted` or `already_exists_same_content`. This is an endpoint acceptance response, not client-side proof that the release was indexed, publicly discoverable, or later installable. The success wording is broader than what this client can independently verify.

### Metadata lookup and trust

`PackageCommandRuntime.cpp::load_registry_runtime_configuration` loads `$VIX_REGISTRY_CONFIG`, otherwise `$XDG_CONFIG_HOME/vix/registries.toml`, otherwise `$HOME/.config/vix/registries.toml`. An absent file yields an empty configuration. Format 1 supports `[[registry]]` entries with `id`, `authority-id`, and ordered `locations`, and `[[trusted-key]]` entries with authority ID, key ID, Ed25519 algorithm, and public key. Metadata locations are HTTPS or local file bases. The parser rejects unknown config keys. It currently does not parse a distinct `content-locations` field; install/development setup derives content locations from the same configured `locations` list.

`RegistryMetadataSource.cpp` implements a read-only static-object protocol. For identity `(registry,publisher,name)`, it fetches:

1. `metadata/v1/registries/{registry}/head.toml`.
2. The sequence-and-digest-addressed immutable `snapshot.toml`.
3. If listed, the immutable package observation TOML under that snapshot.

The mutable head binds registry ID, monotonically increasing sequence, snapshot digest, authority ID, key ID, and signature. The snapshot manifest and each package observation bind their registry, sequence, digest, and package identity. The code hashes canonical payloads, verifies the Ed25519 authority signature through locally configured trusted keys, and fails closed on malformed or mismatched identity/digest. Metadata HTTP retrieval is bounded, disallows downgrade/credential-bearing redirects, limits redirects, and only accepts identity encoding.

`RegistrySnapshotState.cpp` and metadata storage enforce monotonic accepted snapshot state and detect rollback/equivocation for a client with a previously accepted state. First contact still relies on the configured trust key and current head response; a CDN can replay an older but valid signed head to a client with no prior state unless another freshness mechanism exists.

### Resolution, lockfile, acquisition, materialization

`PackageCommandRuntime.cpp::parse_native_add_arguments` supports `--registry` and exact/compatible constraints. Registry package additions resolve against `RegistryPackageIdentity`; bare adds select the highest stable verified release, record a compatible requirement, resolve the complete graph, and update `vix.toml`/`vix.lock` transactionally. `NativeDependencyMutation.cpp`, `MetadataAcquisition.cpp`, `Resolver.cpp`, and `ResolutionCatalog.cpp` perform resolution. Registry aliases are package names by default; root aliases must be unique.

`Lockfile.cpp` and `TomlParser.cpp` serialize registry lock nodes with registry ID, publisher, package name, resolved version, content digest, and dependency edges. Git nodes record normalized repository, exact commit, digest, and dependencies. Stable node IDs are computed from immutable identity: registry ID + publisher + package + version for Registry nodes, repository + commit for Git nodes. The registry snapshot sequence is not recorded in `vix.lock`; locked content digest is. Registry identity is retained across resolution and install, while a Registry’s authority/location/trust configuration remains machine/user configuration rather than project lock data.

`PackageContentAcquisition.cpp` resolves each lock node’s Registry ID through configured routing, obtains content from ordered mirrors, parses canonical P10O bytes, compares the resulting content ID to the exact lock digest, and admits only verified bytes to the content store. `RegistryContentTransport.cpp` fetches the digest-derived path `objects/sha256/{prefix}/{remainder}` over HTTPS or local `file://`; redirects are constrained and response size is bounded (default maximum is 1 GiB). The filesystem content store is keyed by digest and applies local path/permission/locking protections.

`vix install` checks the existing lock and materializes exact locked content; online mode can fetch missing content, offline mode cannot use network or re-resolve. `PackageMaterialization.cpp` stages packages beneath the project, and build integration validates declared exports/targets. These contracts provide reproducible byte identity once a valid lock exists; they do not make a mutable version name immutable at the Registry authority by themselves.

## B. Registry independence verdict: PARTIAL

### What is genuinely configurable

- No built-in publication URL or embedded public trust key was found in the inspected current CLI paths.
- Publish targets are keyed by Registry ID in publishing config and can point to different HTTPS bases.
- Runtime metadata config can contain several Registry IDs, each with an authority ID and location list.
- Trusted keys are configured per authority ID; the same CLI supports more than one authority.
- Add/remove accept an explicit Registry ID, and lock nodes/hash identities preserve it.
- Metadata and package content are read from HTTPS or local file mirrors; GitHub is not required by those readers.
- Tests exercise `vix` and `corp` registries, separate authority identities, routing, lock identity, and collision/conflict validation.

This is meaningful protocol-neutral structure. `vix` is a logical default, not a code-level URL privilege: omitting `--registry` chooses that ID, and users still need configuration mapping it to an endpoint/key. No special `vix` endpoint branch was found in the inspected resolver or transport.

### Why it is not yet a proven open protocol

1. The normative wire format is only discoverable by reading implementation and tests; no standalone current-generation registry protocol document was found in the inspected CLI or root docs.
2. The publisher speaks a request/response submission API, but the reader speaks static metadata snapshots and object paths. No source in this checkout connects acceptance to durable object storage, snapshot generation/signing, and published object layout.
3. Publication configuration and read configuration are independent files and contracts. The CLI does not prove that the endpoint, metadata location, authority/key, and content location describe the same authority or that identity is bound across those files beyond signed metadata checks.
4. We did not find a current-generation registry server implementation or service conformance suite in the inspected root/CLI sources. A third party can reverse-engineer these formats, but that is not sufficient for reliable interoperability.
5. Trust bootstrap is out of band: each consumer needs authority ID and public key provisioning. There is no portable registry discovery document, key rotation/revocation protocol, or self-service trust policy shown in this format.
6. `vix add` defaults Registry ID to `vix`; namespace collision is therefore protected by explicit registry selection only when a project author configures/uses IDs correctly. Lock identity prevents later silent cross-ID substitution, but it does not solve typosquatting or first-resolution dependency confusion across trust domains.

### Collision behavior

The identity model and resolver catalog use `(registry,publisher,name,version)` and detect contradictory candidates/digests. The lock can represent same publisher/name/version from two Registry IDs as distinct immutable nodes. CLI `vix add` maps a Registry requirement to package-name alias and root aliases must be unique, so two same-name roots are awkward through the command flow; an explicit project manifest can use distinct aliases. The desired collision scenario has unit-level resolution/identity coverage, but no full CLI test demonstrating two simultaneously configured sources with the same identity and explicit aliases was found. There is no automatic cross-registry fallback in identity-based routing; a configured mirror list for one Registry is a location failover list for that Registry, and signature/authority failure is terminal rather than a reason to trust another authority.

## C. Current publisher/consumer flow

### Publisher today

1. Create `vix.package.toml` with identity/version, integration, exports, and any declared Vix dependencies.
2. Ensure package source/include roots and exported targets satisfy the current package contract.
3. Configure a matching `[registries.<id>]` publication target in `publishing.toml`, including HTTPS endpoint and token environment-variable name.
4. Set that token environment variable.
5. Run exactly `vix publish`.
6. The CLI snapshots local package files into canonical P10O bytes and submits them in an authenticated JSON POST to `<endpoint>/packages`.
7. It reports success only when the endpoint returns accepted or already-exists-same-content.

There is no Git requirement, tag, repository URL, or immutability proof tied to a source commit in this command. The content digest identifies the collected local tree. The command cannot independently distinguish “accepted but awaiting indexing” from “discoverable and installable” unless the remote service response contract promises more; the client has no follow-up read/resolve check.

### Consumer today

For Registry use, consumer must have `registries.toml` mapping the exact Registry ID to HTTPS metadata location(s), authority ID, and trusted Ed25519 public key. It runs:

```sh
vix add publisher/package --registry registry-id
vix install
vix build
```

`vix add` resolves metadata and creates/updates `vix.toml` and `vix.lock`; `vix install` fetches/validates locked content and materializes it. There is no currently supported new-generation `vix search` or `vix registry sync` in the frozen command contract. Discovery is exact-identity configuration plus registry metadata lookup, not keyword search or web catalogue browsing.

For Git packages, `vix add <git-url> [--commit|--tag|--branch]` uses `GitPackageMetadataSource` and requires the package contract at the selected revision. Branch/tag intent is resolved to a commit in the lock. A raw conventional CMake project without a valid `vix.package.toml` integration/export contract is not shown to be accepted as a package by the new Registry/Git package resolver.

### State transitions and authority boundaries

| State | Implemented boundary | Evidence and limitation |
|---|---|---|
| Prepared locally | `prepare_package_publication` validates and hashes tree | Unit tests cover P10O and exclusion of local state. |
| Submitted | HTTPS POST to configured endpoint | Transport code does this; no service integration test. |
| Accepted | Recognized `accepted` / same-content status | The command trusts the response. |
| Indexed | Signed snapshot/head now includes release | Not verified by `vix publish`; no observed server pipeline. |
| Discoverable | consumer resolves configured Registry identity | Metadata reader exists; public website/live current authority unverified. |
| Installable | locked content object retrieved and digest verified | Components independently tested; publication-to-object-path link is unproven. |

The authoritative success boundary currently implemented in CLI is “publication endpoint accepted the submission,” not “another clean client can resolve and install it.”

## D. CDN feasibility

### Already compatible with static delivery

- `head.toml` is a small mutable pointer.
- Snapshot manifests and package observations are sequence + SHA-256-addressed immutable objects.
- Package content uses digest-derived immutable object paths.
- Readers use GET-like HTTPS retrieval, enforce maximum sizes, and validate metadata signature/digests and content digest.
- Local `file://` metadata/content fixtures demonstrate transport-neutral object layout.
- Mirrors can be ordered for fallback, while metadata authority verification prevents a mirror from silently changing signed content.

Thus the read side is naturally CDN/object-storage compatible: publish immutable snapshot/object keys first, then update head last. Cache long-lived immutable objects; make head revalidation/freshness policy explicit. A stale cache may serve an older valid signed head; previously established local sequence state detects rollback, but first-time consumers have no remembered newer sequence. TTL/revalidation and/or short-lived signed freshness data remains a protocol policy decision.

### Operations that cannot be static-only

Authenticated writes and state transitions include publisher authorization, duplicate/version conflict arbitration, content validation, immutable version enforcement, snapshot sequence allocation, signing, and making a new snapshot authoritative. The current CLI's `POST /packages` is one possible submission interface, but its protocol semantics and server obligations are not documented or verified. These functions may run in a registry-specific publication service, CI workflow, or administrator process; they need not share an implementation with the CDN origin.

### Trust and availability

- A CDN is not the trust root: Ed25519 metadata signatures and locked content digests allow integrity/authenticity checking if keys are provisioned correctly.
- Signatures do not prove that a publisher is authorized for a namespace; that is authority policy at publish acceptance.
- Content digest verification protects bytes but not the safety of CMake code when built; package installation/build executes or configures third-party build logic and remains a developer trust decision.
- Offline `vix install` can use durable local package bytes, but cannot acquire missing content; the client has no demonstrated CDN stale-cache repair except configured location fallback.
- If CDN is unavailable, online metadata lookup/acquisition fails unless a configured alternate location or local cache can satisfy it. No centralized coordinator is inherently required for read distribution; a registry operator must coordinate its own authoritative head/snapshot publication and signing.
- GitHub is optional for the new reader formats and Git package source can use supported Git URLs. It is, however, imposed by the old Vix2 repository validator documented by `vixcpp/registry`.

The source format therefore makes CDN distribution plausible now, but a production-safe publication/index pipeline, freshness contract, key lifecycle, and end-to-end service are missing/unverified.

## E. Existing Registry and Packages website

### Repositories and live resources

- The public [vixcpp/registry repository](https://github.com/vixcpp/registry) README calls itself the official registry, describes JSON files in `index/`, GitHub repository/tag/commit records, `vix registry sync`, `vix search`, registry PR validation/auto-merge, and deployment to a separate `registry-web` site. Its published contract/examples use `vix.json`, Git tags, and old option-bearing `vix publish`; this is incompatible with the checked-out new CLI’s `vix.package.toml`, content upload, signed snapshot metadata, and lock format.
- The public [vixcpp/vixcpp.github.io repository](https://github.com/vixcpp/vixcpp.github.io) describes the broader Vix website and links to `registry.vixcpp.com`. Its README includes historical runtime/app-framework content. No current-generation `/packages` route or integration with the new metadata protocol was verified from the repository snapshot accessible through this audit.
- The registry repository README identifies [`vixcpp/registry-web`](https://github.com/vixcpp/registry-web) as the website source and states its deployment hook runs after `registry.json` or `index/**/*.json` changes on `main`, fetches registry data, generates a public index, and builds a frontend. That describes the old JSON catalogue. The repository itself could not be inspected in this environment; its current existence, deployment workflow, and live behavior are unverified.
- `https://vixcpp.com/packages`, `https://vixcpp.com/registry`, and `https://registry.vixcpp.com` could not be fetched by the browsing tool during this audit. This is not proof of endpoint failure. Live routes, current backend schema, and deployed data are **unverified**.
- In this root checkout, `scripts/download_registry_docs.py` reads the legacy `~/.vix/registry/index/index` JSON tree and downloads package README files. It is historical and not wired to new Registry metadata. `docs/getting-started/index.md` still points to `https://registry.vixcpp.com`.

### Current discovery status

The new CLI has no public `search` command in its frozen contract. `vix add` performs exact identity resolution from configured Registry metadata, not browse/search. The current website source inspected via public repository summary and registry README belongs to the older static JSON index flow. No evidence found that new `vix publish` automatically updates that catalogue.

The intended terminology should be maintained distinctly:

- **Packages**: optional discovery catalogue at `/packages`.
- **Registry**: one protocol-compatible authority for identity, version records, metadata, and source/content references.
- **Package manager**: CLI resolution, lock generation, acquisition, integrity verification, local storage, and build integration.

A package should be installable by known identity from a configured third-party Registry even if it is never listed on `vixcpp.com/packages`. The Packages website can index one or many opt-in Registry feeds and must show provenance/trust/source Registry distinctly; it must not assign canonical package names or be required for installation.

### Smallest `/packages` capability

The site would need a generated/searchable catalogue data contract that can ingest signed package observations from multiple compatible registries while preserving each canonical `(registry,publisher,name)` identity. It should present source registry, authority/verification state, versions, repository/license/platform/C++ requirements/build targets/dependencies, docs/README/examples, publication time, and maintainer data where supplied. The current package manifest does not require most of these fields, so they cannot be reliably displayed without an optional metadata extension or repository-derived data with clear provenance. A site index refresh needs observable success/failure and freshness, but this remains separate from Registry authority acceptance.

## F. External C++ libraries

The package manager has two implemented source kinds: Registry and Git. The Git source is not a transparent adapter for arbitrary CMake repositories: metadata resolution reads and validates a Vix package contract at the pinned Git revision, then install checks canonical package-content digest and build integration declarations. `CMakeConfigIntegration` can name a CMake package config and exported target mapping; the build path verifies configured target/export relationships, but it does not safely infer every upstream project's build/install conventions.

For fmt, spdlog, Asio, RE2, and OpenSSL, a developer can use direct native toolchain integration outside `vix add`, or a Vix Git package only if the repository/revision contains a compatible Vix contract (possibly maintained in an authorized wrapper/fork). The current Registry does not index these projects automatically, and no tested upstream adapter was found. Do not claim these five are available through new Registry package resolution.

An external-library catalogue is feasible as a separate listing type, not as an impersonated native Vix publication. It should record upstream canonical URL, immutable commit/tag-to-commit mapping, license and provenance source, supported platforms/toolchains, CMake config/targets and how verified, integration recipe, maintainer/curator identity, last verification date, and status. Discovery metadata should label “community indexed” vs “maintainer published”; consumers should not confuse a curated recipe with upstream endorsement. A pinned Git commit gives source reproducibility but not automatically license correctness, security review, binary reproducibility, or target availability.

One discovery UI may show both types with explicit trust/provenance categories. Their resolution and publisher authorization contracts should remain distinct unless future evidence supports a common immutable package contract.

## G. Security and integrity findings

Priorities reflect impact to the requested ecosystem, not a claim of exploitability in every deployment.

### High: publication acceptance is not proven to produce installable data

The publisher sends canonical bytes and a content ID to `/packages`; install later requests a digest-derived object path while metadata advertises a content ID. No tested server lifecycle proves these are stored/published atomically or that the package version record becomes visible only after object availability. This can produce “published” success with no resolvable/installable release, or a partially committed release. Acceptance needs a transactional authority contract and client conformance test.

### High: protocol and service interoperability are not independently specified

Metadata/head signatures and canonical hashing are security-sensitive byte-level protocols. In the inspected revision they are source-defined/test-defined, without a standalone versioned normative specification for third-party implementers, test vectors, complete field/error rules, publication state transitions, or key lifecycle. An open-source implementation alone does not establish interoperability.

### High: namespace authorization and signer governance are registry policy

The client verifies configured authority identity/key signatures for metadata, but it cannot determine whether a publisher was authorized to claim a namespace, whether a release was reviewed, or whether signer keys are revoked. Those controls must be part of each Registry's policy and documented trust onboarding. A signed snapshot proves the configured authority signed it, not that the upstream library author did.

### Medium: signed mutable head has first-use freshness exposure

Immutable snapshot addresses and monotonic stored client state mitigate altered data and rollback after a client has accepted newer state. A fresh consumer can accept an older authentic signed head. CDN caching therefore needs a defined freshness strategy and tests for stale-head delivery, first install, and trusted-state persistence.

### Medium: lock carries Registry ID and bytes but not authority/snapshot provenance

The lock preserves package Registry ID/version/digest, preventing content substitution without digest mismatch. It does not bind the configured Registry authority public key, metadata snapshot sequence/digest, or a verifiable publisher authorization statement. Replaying the lock with same Registry ID against a changed local configuration could alter who is trusted for future resolution, although locked bytes are still digest-pinned. Decide whether lock provenance should record authority/snapshot data; this is not necessary to preserve exact installed bytes but matters for supply-chain auditability.

### Medium: source publication snapshots working local tree, not a commit

No Git/tag/clean-tree check is performed. The digest cryptographically identifies exactly what is submitted, which avoids silent local tree drift after the snapshot, but there is no direct link to an upstream repository revision, signed tag, or source provenance. Registry policy may require it, but client does not.

### Medium: package build metadata is executable integration input

Verified canonical bytes protect integrity, not benign behavior. CMake configuration/build scripts, dependency declarations, and package exports may execute code. CLI metadata validation cannot replace user review, sandboxing, or policy controls. Website catalogue must not imply that a signature or listing is a security endorsement.

### Lower: same-name default namespace confusion

Registry ID is part of identity and explicit `--registry` exists, but defaulting to logical `vix` means typo/omission can select another configured source than intended. There is no silent ID substitution in lock resolution, but documentation and diagnostics should make the selected Registry visible. No cross-registry auto-fallback was found.

## H. Evidence matrix

| Capability | Classification | Evidence / limitation |
|---|---|---|
| Current package command grammar | IMPLEMENTED AND TESTED | `VIX_CLI_CONTRACT.md`; command parser tests. |
| Registry identity `(registry,publisher,name)` | IMPLEMENTED AND TESTED | `Models.hpp`, TOML parser, resolver/catalog and lock tests. |
| Multi-Registry config and explicit selection | IMPLEMENTED AND TESTED | `PackageCommandRuntime.cpp`; `NativePackageCommandRuntimeTests.cpp` configures `vix` and `corp`; no real independent server. |
| Publication package validation and canonical snapshot | IMPLEMENTED AND TESTED | `PackagePublication.cpp`, `NativePackagePublicationTests.cpp`; fake transport boundary. |
| Authenticated publication HTTP request/status mapping | IMPLEMENTED BUT UNVERIFIED | `RequestsPackagePublicationTransport`; no live service or end-to-end publication test. |
| Registry-independent metadata reader | IMPLEMENTED AND TESTED (client-side fixtures) | `RegistryMetadataSource.cpp`, metadata source tests; protocol lacks external normative spec/server. |
| Registry-authority Ed25519 signature verification | IMPLEMENTED AND TESTED | `RegistryMetadataSource.cpp`, authority test vectors use generated local keys. |
| Snapshot rollback/equivocation protection | IMPLEMENTED AND TESTED | `RegistrySnapshotState.cpp` and tests; first-contact freshness remains an architectural gap. |
| Lockfile preserves Registry ID/version/content digest | IMPLEMENTED AND TESTED | `Lockfile.cpp`, parser and lock integrity tests; no authority/snapshot provenance. |
| Digest-addressed package content transport and verification | IMPLEMENTED AND TESTED (mock/file/HTTP fixtures) | `RegistryContentTransport.cpp`, `PackageContentAcquisition.cpp`, tests; no live Registry object publication proven. |
| `vix install` consumes exact lock without resolution | IMPLEMENTED AND TESTED | install and lock tests; current package-source configuration remains external. |
| End-to-end publish → indexed → add → install → external consumer | MISSING | No cross-boundary service test and no verified current-generation service implementation. |
| Independent Registry can implement full protocol today from published spec | MISSING | No standalone current protocol specification/conformance suite found. |
| Official registry endpoint/authority is hardcoded as privileged | MISSING (no such branch found) | `vix` appears as a logical default only; no built-in URL/key. Need keep this true as config evolves. |
| Official endpoint currently provides new protocol | EXTERNAL DEPENDENCY / UNVERIFIED | Live endpoints inaccessible; no source evidence from new authority. |
| Public `/packages` catalogue for new format | MISSING / UNVERIFIED | No route/source verified; accessible site/repository evidence describes old JSON index. |
| Automatic catalogue indexing after publish | MISSING | `vix publish` has no website/index handoff; old registry repo workflow indexes old JSON/tag model. |
| CDN-compatible immutable read layout | PARTIALLY IMPLEMENTED | Immutable snapshot/object paths and file/HTTPS readers exist; freshness/update behavior and deployed static origin unverified. |
| External C++ package adapters (fmt/spdlog/Asio/RE2/OpenSSL) | MISSING | Git source requires Vix package contract; no verified adapters. |
| Existing `vixcpp/registry` JSON/Git-tag schema as new protocol | INCOMPATIBLE | Repository README describes Vix2 JSON entries, tags, registry PR workflow. |
| Existing search/registry CLI docs as current command instructions | INCOMPATIBLE | They describe deprecated commands/options and old `vix.json`/global install semantics. |

## I. Test and workflow evidence

Tests inspected include:

- `modules/cli/tests/NativePackagePublicationTests.cpp`: P10O preparation, local exclusions, duplicate/conflict/auth/status mapping, config indirection, distinct publication targets, Git-only rejection. The HTTP service is represented by `FakePublicationTransport`.
- `NativePackageCommandRuntimeTests.cpp`: exact add/remove grammar, logical Registry default and explicit `corp`, runtime config with multiple registries/keys, malformed/duplicate config rejection.
- `NativeRegistryMetadataSourceTests.cpp`: signed head and metadata snapshot fixtures, hash binding, malformed/missing objects, HTTPS and file transports, authority verification, mirror routing.
- `NativeRegistrySnapshotStateTests.cpp`: monotonic snapshot behavior, rollback/equivocation, independent Registry state.
- `NativeRegistryOfflineMetadataTests.cpp`: multiple Registry IDs, cache isolation and deterministic resolution behavior.
- `NativePackageContentAcquisitionTests.cpp`, `NativePackageInstallTests.cpp`, `NativeLockfileTests.cpp`, `NativePackageContentDigestTests.cpp`: exact digest lock acquisition, canonical content, store admission, materialization and lock identity.

No tests were run for this audit. These are source-reviewed existing test bodies, not new runtime evidence. No disposable publisher/consumer scenario was executed because publication-to-service behavior is the disputed missing boundary and would require a service implementation rather than a test shortcut.

## J. External ecosystem findings

The [public registry README](https://github.com/vixcpp/registry) states that the repository stores JSON package entries under `index/`, versions are derived from upstream Git tags/commits, PRs are validated/auto-merged, a scheduled/manual workflow updates versions, and a deployment hook triggers a separate registry website. Its publish and consumer examples use old commands such as `vix publish <version>`, `vix registry sync`, `vix search`, `vix add namespace/name@version`, and `vix install -g`. This is confirmed incompatible with the frozen new-generation contract.

The [official website repository](https://github.com/vixcpp/vixcpp.github.io) README links the Registry and positions the broader platform using older application/runtime language. The registry README identifies `registry-web` as the old catalogue source. External repository and live deployment details were not fully inspectable with the available source/browser access. In particular, neither a deployment of the new signed metadata protocol nor `/packages` behavior was verified.

The old registry repo's README says website data is generated from `registry.json` and `index/*.json` after main-branch changes. It does not establish that a new `vix publish` submission reaches that repository. The old workflow appears to require repository/tag existence and PR merge, while new `vix publish` uploads a local canonical tree to a configured HTTPS endpoint. Treat these as separate generations until an explicit migration or compatibility contract exists.

## K. Minimal future phases

### Phase 1 — Freeze the open protocol document and vectors

Specify format/version negotiation, package manifest semantics, exact canonical P10O encoding/hash, publication request and responses, duplicate/version immutability, metadata head/snapshot/package formats, object path derivation, redirects/limits, trust bootstrap and rotation/revocation, freshness/rollback rules, and error semantics. Publish independent test vectors and a conformance suite. Do not add CLI commands.

Acceptance: a separately implemented mock Registry can consume publication and serve metadata/content without reading CLI source; CLI tests pass against it; malformed signatures/identities/digests/replay are rejected; protocol version incompatibility fails closed.

### Phase 2 — Prove publication-to-read lifecycle with one reference authority

Implement or configure a controlled current-generation test authority that accepts uploads, validates publisher authorization and immutable version/content rules, stores digest objects, creates signed immutable snapshots, updates head only after all referenced objects are available, and returns accurately scoped acceptance state. Add end-to-end tests using temporary storage and an independent consumer config.

Acceptance: publish → clean consumer add/resolve → lock → install → compile/link succeeds; duplicate same bytes is idempotent; same version/different bytes conflicts; accepted-but-not-indexed is not reported as discoverable; interrupted writes cannot expose a partial head; content tampering and missing objects fail.

### Phase 3 — Registry neutrality and collision conformance

Run the same protocol suite against two separately configured authorities with different IDs, endpoints, keys, and storage. Verify same publisher/name/version in two registries selects only the configured ID and lock identity never cross-falls back. Document config examples for operator and consumer; make selected Registry/authority visible in diagnostics.

Acceptance: the independent registry test executes without any HTTP request to official Vix infrastructure; two-ID collision test is deterministic; tampered/untrusted mirror cannot fallback across authorities.

### Phase 4 — CDN read publication and freshness

Host immutable metadata/content paths on a static origin/CDN while keeping authorized write/index/signing in a registry-owned workflow/service. Define head cache headers and freshness/first-contact rollback policy, and provide source-independent config for distinct content mirrors if needed.

Acceptance: stale immutable objects are harmless; stale head behavior follows policy and is tested for first and returning consumers; CDN outage yields bounded actionable failure/fallback; signatures and lock digest reject modified content; no vendor-specific code is required.

### Phase 5 — Packages discovery catalogue

Design `/packages` as an optional index over one or more Registry feeds plus separately labeled external-library listings. Keep canonical identity and authority with each Registry. Extend package metadata only with a versioned optional contract for display fields; do not infer endorsement. Add refresh monitoring and freshness/error visibility.

Acceptance: a new indexed package appears only after its source Registry's authoritative snapshot is published; website records registry ID/provenance/version/docs; package can still be installed when omitted from the website; external listings are clearly not maintainer-published.

### Phase 6 — External C++ library metadata

Define a separate indexed-upstream record with canonical upstream repository, immutable release commit, license/provenance, CMake config/targets and validation evidence. Integrate only when normal CMake conventions can be represented without pretending upstream has published a Vix package. Keep adapter work separate from Registry native package protocol.

Acceptance: fixtures for fmt, spdlog, Asio, RE2, OpenSSL pin exact upstream identities/revisions and target mapping; no source is republished or forked by Vix; a consumer build validates each advertised supported target; provenance label distinguishes upstream vs curator assertion.

## L. Direct answers

1. **What happens today when someone runs `vix publish`?** It validates `vix.package.toml`, snapshots local package files into canonical content, reads an HTTPS destination and token variable from publishing config, and POSTs package metadata/content to `{endpoint}/packages`. It succeeds when that endpoint returns an accepted/same-content status.
2. **Where does the package go?** The CLI sends it to the configured endpoint. The actual backend storage location is controlled by that service and cannot be determined from this client. The consumer implementation later expects digest-addressed object bytes at the configured content mirror; the client does not prove the POST service created that object.
3. **How does another developer discover and install it?** They need the package's exact publisher/name and Registry ID, plus local runtime config containing that Registry's metadata URL, authority ID, and trusted public key; then run `vix add ... --registry ...`, `vix install`, and `vix build`. There is no current new-generation CLI keyword search or verified `/packages` route, and the publication-to-resolution path is not end-to-end proven.
4. **Can an independent organization operate a fully compatible Vix registry today?** Structurally, the client allows independently configured IDs/endpoints/keys and has transport-neutral read code; operationally and normatively, not yet demonstrated. Verdict: PARTIAL.
5. **Does the official registry have special privileges in code/protocol?** No hardcoded official URL/key or distinct official-registry branch was found in inspected new CLI code. The logical ID `vix` is the default when omitted and therefore a convenience/default namespace, not an authority privilege. Production configuration remains unverified.
6. **Could existing metadata be distributed through a CDN?** Yes for immutable signed snapshots/package observations and digest-addressed content; the mutable head needs explicit cache/freshness policy. Publication authorization, version conflict handling, signing, and pointer update remain authoritative write/state transitions outside a static CDN.
7. **How does a package become visible on the current website?** The checked-in old registry docs describe JSON index update/merge triggering a `registry-web` deployment. No mechanism connecting new `vix publish` to that old index or new metadata format was found. Live behavior is unverified.
8. **What is required to move discovery to `/packages`?** Build an optional catalogue consuming one or more versioned registry feeds, display each source identity/provenance, define the discoverability metadata fields and refresh/failure visibility, and keep website indexing independent of package authority/resolution. Do not require site registration to install from a third-party Registry.
9. **Single most important missing foundation?** A normative, independently implementable publication-to-authoritative-metadata/content protocol, backed by conformance vectors and one end-to-end reference authority test. This closes the gap between submission acceptance and discoverable/installable content without privileging the official Registry.

## Evidence status and limitations

- Source findings apply to root commit `46b71aaa80ed74d5a7da29547a92d0f9a885599a` and CLI submodule commit `631a3d26520405ae635d2ace9fcc78f1ef3cf4d2`.
- Repository-level registry and website claims come from public README/source summaries; current deployment, `/packages`, and live endpoints were not verified. Links: [vixcpp/registry](https://github.com/vixcpp/registry), [vixcpp/vixcpp.github.io](https://github.com/vixcpp/vixcpp.github.io), [vixcpp/registry-web](https://github.com/vixcpp/registry-web), [vixcpp.com/packages](https://vixcpp.com/packages), [registry.vixcpp.com](https://registry.vixcpp.com).
- No builds, tests, publication, or remote mutation were performed for this audit.
- No implementation changes were made; this document is the requested research deliverable.
