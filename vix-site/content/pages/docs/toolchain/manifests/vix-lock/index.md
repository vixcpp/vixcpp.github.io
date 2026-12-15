# `vix.lock`

`vix.lock` is generated resolution evidence for a native project's complete Git and Registry dependency graph. Commit it for applications and other projects whose consumers must reproduce the same selections. Edit `vix.toml` for requirements; use `vix update` to select a new graph and `vix install` to materialize the existing one. Hand editing a lockfile can break the relationship between declared roots, graph edges, and verified content.

The format-1 root contains `format`, `root-requirements-digest`, `[[roots]]`, and `[[nodes]]`. The digest binds the lock to the declared root requirements. A root records its alias, normalized declaration, and selected node. A node records an internal ID, acquisition source, exact Registry version or Git commit, content digest, and nested dependency edges. Each edge names its dependency alias and destination node. The parser rejects unknown fields and malformed source-specific shapes.

The content digest is an integrity identity, not a friendly package version. Registry content must also satisfy authenticated signed metadata and lifecycle state. A cached object cannot override a previously authenticated revocation. `vix install --offline` can verify already known state but cannot learn new revocations while disconnected. This is why an offline build can be reproducible without claiming to be freshly checked against the live Registry.

Removing a root prunes unreachable nodes while retaining valid locked identities for remaining roots. Updating may deliberately change versions or commits. Review lockfile diffs for changes in source, version, commit, content digest, and dependency edges before accepting an update.

## Format-1 record shape

| Record | Required fields | Purpose |
| --- | --- | --- |
| Root | `format`, `root-requirements-digest`, `roots`, `nodes` | Binds the graph to current declared root requirements. |
| `[[roots]]` | `alias`, `declared`, `node` | Connects a declared alias to its selected node. |
| Registry `[[nodes]]` | `id`, `source`, `registry`, `publisher`, `name`, `version`, `digest` | Exact Registry identity and content; optional `dependencies` records outgoing edges. |
| Git `[[nodes]]` | `id`, `source`, `repository`, `commit`, `digest` | Exact Git identity and content; optional `dependencies` records outgoing edges. |
| Node `[[nodes.dependencies]]` | `alias`, `node` | Package-local dependency alias and destination node; omitted when there are no edges. |

The IDs and digests are machine-generated identities. A lock entry alone does not authenticate a Registry version: the client also checks trusted metadata and persisted lifecycle state. The CLI owns this file's updates. If it is malformed or no longer matches the declarations, use the package commands to obtain a valid graph rather than editing node IDs or digests by hand.

## Declared root and graph details

Each `[[roots]]` entry binds a project alias to both its normalized `declared` requirement and a selected `node` ID. A Registry `declared` table contains `source = "registry"`, `registry`, `publisher`, `name`, and exactly one of `exact` or `compatible`. A Git `declared` table contains `source = "git"`, `repository`, and exactly one of `commit`, `tag`, or `branch`. These are the requirement that was resolved, not proof that a remote tag or branch will continue to point to the same commit later.

A Registry `[[nodes]]` entry fixes `id`, `source`, `registry`, `publisher`, `name`, `version`, and `digest`. A Git node fixes `id`, `source`, `repository`, `commit`, and `digest`. A nonempty `[[nodes.dependencies]]` list contains `alias` and destination `node` for each outgoing edge; omit the list when there are no edges. The parser rejects an explicitly empty dependency table array because it is ambiguous with a malformed graph encoding. Vix validates that references and content satisfy the graph before use.

The root `root-requirements-digest` binds this generated graph to the current manifest's declared roots. It does not make future remote state available offline. Online Install can refresh authenticated Registry lifecycle metadata while preserving the locked versions and content; offline Install uses verified local content and authenticated state previously received. A terminal revocation remains effective in either mode. These rules explain why two clients with identical lockfiles can differ in their knowledge of a newly published revocation while disconnected.

## Source at the documented revision

[src/project/native/TomlParser.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/TomlParser.cpp).
