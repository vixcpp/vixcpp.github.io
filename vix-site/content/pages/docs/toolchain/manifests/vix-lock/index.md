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
