# Dependencies and lockfiles

Git and Registry are two acquisition sources in one dependency system. `vix add publisher/package` declares a Registry requirement, and `vix add <git-url>` declares a Git requirement. Both can occur at the root or transitively inside another package. The resolver handles Git-to-Git, Git-to-Registry, Registry-to-Git, and Registry-to-Registry edges, shared dependencies, diamonds, incompatible version constraints, and cycles as one graph.

## Declarations and exports

A package's `vix.package.toml` names one or more exports and its own package requirements. A native project's `vix.toml` declares root requirements and attaches exports to specific targets with `package-uses`. When exactly one executable and one export make that association unambiguous, `vix add` can attach it automatically. Multi-target or multi-export projects must state which target uses which export and with what visibility. This prevents a dependency's unrelated examples or tests from becoming part of an application build.

Registry requirements choose an exact or compatible version. Git requirements choose a commit, tag, or branch and resolve to a full commit. The logical Registry identity and trust configuration matter: a matching `publisher/package` name at an untrusted endpoint is not interchangeable with authenticated metadata from a trusted Registry.

## Locked selections

`vix.lock` records normalized roots, source identities, exact selected versions or commits, content digests, and graph edges. It is generated evidence, not a second manifest for manual edits. `vix install` materializes its exact graph without implicitly updating versions. `vix update` deliberately selects a graph again; review and commit its lockfile changes. `vix remove` prunes nodes no longer reachable from roots while preserving valid locked choices for the remaining graph, including a temporarily unavailable Git upstream when its verified content is sufficient.

An explicit online install refreshes relevant authenticated Registry lifecycle metadata even if content is cached. Offline install never contacts a source and requires already verified local content. Once a terminal revocation has been authenticated, cached content cannot override it. A disconnected client cannot discover a *new* revocation it has never received, so an offline success is not a claim of live Registry freshness.

## Integrity and failure behavior

Git content is tied to an exact resolved commit and canonical content digest. Registry content is tied to authenticated signed metadata and a verified object digest. Transport errors, a missing package, no eligible version, a genuine constraint conflict, a yanked version, a revoked version, and a digest mismatch are different conditions. The CLI should report the evidence it has and retain the original cause rather than inventing a missing package after a failed network request.

CI that intends reproducibility should commit `vix.toml` and `vix.lock`, run `vix install`, and build the selected targets. Offline CI can use `vix install --offline` only after populating the verified content store and trust state. Do not assume a lockfile makes a different compiler, SDK, target ABI, or runtime environment identical.

## Source code

- [Resolver.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/Resolver.cpp) selects Registry versions and Git revisions for the graph.
- [Lockfile.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/Lockfile.cpp) represents and validates locked selections.

## Related documentation

- [`vix add`](/docs/toolchain/commands/add/)
- [`vix install`](/docs/toolchain/commands/install/)
- [`vix update`](/docs/toolchain/commands/update/)
- [`vix.lock`](/docs/toolchain/manifests/vix-lock/)
- [Registry trust](/docs/toolchain/registry/)
