# `vix.lock`

`vix.lock` is generated resolution evidence for a native project's complete Git and Registry dependency graph. Commit it for applications and other projects whose consumers must reproduce the same selections. Edit `vix.toml` for requirements; use `vix update` to select a new graph and `vix install` to materialize the existing one. Hand editing a lockfile can break the relationship between declared roots, graph edges, and verified content.

The format-1 root contains `format`, `root-requirements-digest`, `[[roots]]`, and `[[nodes]]`. The digest binds the lock to the declared root requirements. A root records its alias, normalized declaration, and selected node. A node records an internal ID, acquisition source, exact Registry version or Git commit, content digest, and nested dependency edges. Each edge names its dependency alias and destination node. The parser rejects unknown fields and malformed source-specific shapes.

The content digest is an integrity identity, not a friendly package version. Registry content must also satisfy authenticated signed metadata and lifecycle state. A cached object cannot override a previously authenticated revocation. `vix install --offline` can verify already known state but cannot learn new revocations while disconnected. This is why an offline build can be reproducible without claiming to be freshly checked against the live Registry.

Removing a root prunes unreachable nodes while retaining valid locked identities for remaining roots. Updating may deliberately change versions or commits. Review lockfile diffs for changes in source, version, commit, content digest, and dependency edges before accepting an update.
