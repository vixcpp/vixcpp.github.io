# `vix update`

`vix update` re-resolves the **complete** package graph declared by a native project's `vix.toml` and publishes a new `vix.lock`. It does not change dependency declarations, acquire package contents, or build targets. Review the resulting lock, run [`vix install`](/docs/toolchain/commands/install/) to materialize selections, and then build and test the project. This command updates project dependencies, not the Vix executable; Toolchain upgrades use [`vix upgrade`](/docs/toolchain/commands/upgrade/).

This page audits Vix `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6` and CLI `076a8be52e91219d7ed5425770acf73f28750440`. Local Linux tests used the separately installed `vix 3.0.0-dev.127227c`.

## Public syntax

```console
$ vix update --help
Usage:
  vix update

Refresh the complete dependency graph declared by the current project.
```

There are no update-specific options or package selectors in the public parser. Run from the native project directory. An argument such as a package name is rejected; `--help` is handled by the public CLI before command parsing. `vix update` is not [`vix install`](/docs/toolchain/commands/install/): install requires a current lock and restores its selected graph, while update selects again from available metadata.

## A Registry update

A Registry requirement in `vix.toml` can use an exact or compatible version selector. `vix update` queries authenticated metadata, resolves all direct and transitive requirements again, and writes the resulting selection to `vix.lock`. It does **not** change the requirement in `vix.toml`, acquire the selected content, or build a target. The usual sequence after reviewing a lock change is:

```console
$ vix update
$ vix install
$ vix build
$ vix test
```

For example, an exact requirement remains on that version if it is still eligible; a compatible requirement may select a newer eligible release in its allowed family. A shared transitive package is represented by one selected node when all its consumers' requirements agree. The updated lock records the new version, digest, and graph edges. Inspect that diff before installing and testing it. If no candidate satisfies all paths, update fails rather than silently choosing incompatible versions.

## Version requirements and graph resolution

The resolver obtains authenticated candidate metadata for every declared Registry root and its transitive requirements. It validates candidate metadata, sorts versions in descending order, then searches for a graph satisfying all constraints. A compatible `1.0.0` requirement admits stable `1.x.y` versions at or above `1.0.0` and excludes `2.x.y` and prereleases. A compatible `0.2.0` requirement stays within `0.2.x`; compatible `0.0.3` is restricted to `0.0.3`. An exact requirement stays at its declared version while that release remains eligible. Exact requirements can explicitly name a prerelease; compatible selection excludes prereleases.

The resolver considers constraints from **all** paths to a package. A shared transitive package is represented by one selected node; its consumers point to that node. If their requirements cannot be satisfied by one selection, resolution fails. The command refreshes the entire graph, not only changed direct packages. New or removed transitive edges can add or remove nodes from the new lock. A successful update can expose source incompatibility during the later build; the resolver verifies package contracts and dependencies, not application-level API compatibility.

A current lock does not freeze an update: the resolver consults current metadata again. If selection does not change, the lock can remain byte-for-byte identical, but that does not mean metadata acquisition or computation was skipped. If the lock is missing, update can regenerate it from valid declarations. When a declared package version is now revoked, the resolver cannot retain it as an eligible candidate; choose an allowed replacement or deliberately revise the requirement. An exact pin to a revoked version cannot be repaired by install or cache reuse.


## Git revisions

For Git requirements, the manifest stores the repository and a branch, tag, or commit selector. The lock stores the selected full commit and content digest. A moving branch can therefore select a different commit during update. A tag also resolves to a commit and can move at the source; an explicit full commit remains pinned. The resolver asks the source for the declared selector again on each update. Review changes to package metadata, exported targets, and transitive requirements as well as the Git revision. Do not rely on a mutable branch or tag as an immutable version guarantee.

## Lock and build effects

`vix update` reads `vix.toml`, snapshots manifest and lock input, acquires resolution metadata, validates and serializes a new lock, checks that project state did not change during resolution, then publishes the lock under the project mutation journal. It does not rewrite the manifest. If no package roots remain, it removes a stale lock. A change to a declared requirement affects selection on the next update; install alone instead reports a stale lock.

The command does not install newly selected content or compile anything. Existing content objects and old compiled artifacts are not deleted by the update command. Subsequent install obtains new content; the native build engine then evaluates changed package inputs and rebuilds as needed. Cache invalidation depends on dependency and build fingerprints; an update message alone does not mean every compilation unit will rebuild. Review and test the software after an update.

## Errors and consistency

A missing or invalid native manifest, unknown arguments, unavailable Registry or Git source, conflicting requirements, invalid metadata, and filesystem publication failures can stop update. A package with no eligible candidate or a revoked exact version reports [`error[P0000]`](/docs/diagnostics/P0000/) with explanatory notes. Invalid command syntax uses [`error[A0000]`](/docs/diagnostics/A0000/). The command updates the whole graph; it has no positional package selector.

Resolution failures generally retain the prior lock bytes, while a manifest the developer edited before invoking update is not rolled back. The mutation service checks input snapshots and uses a journal, but metadata acquisition can update caches and no blanket rollback of all external state is promised. If the old lock no longer matches the manifest, [`vix install`](/docs/toolchain/commands/install/) rejects it. Review both files before retrying.

## Options

| Option | Effect |
|---|---|
| [`--help`](#help) | Display public command help. |

### `--help`

The public CLI intercepts `--help` and `vix help update` to display the help shown above. There are no update-specific flags, per-package selectors, offline option, or release option. Global CLI behavior is described under [Global command options](/docs/toolchain/commands/global/).

## Dependency lifecycle

| Command | Manifest roots | Lock selection | Acquired content | Build artifacts |
|---|---|---|---|---|
| [`vix add`](/docs/toolchain/commands/add/) | Adds one | Resolves entire graph | No installation | Unchanged |
| [`vix remove`](/docs/toolchain/commands/remove/) | Removes one | Prunes reachable graph | Retained | Not rebuilt immediately |
| [`vix install`](/docs/toolchain/commands/install/) | Unchanged | Requires current lock | Acquires and materializes | Not compiled |
| `vix update` | Unchanged | Re-resolves entire graph | No installation | Not rebuilt immediately |
| [`vix build`](/docs/toolchain/commands/build/) | Unchanged | Consumes dependency state | Uses available packages | Constructs targets |

The table describes successful paths. Network and cache behavior depend on the package source and available metadata.

## Source code

- [UpdateCommand.cpp: Public update dispatch](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/UpdateCommand.cpp)
- [PackageCommandRuntime.cpp: Public argument validation and reporting](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackageCommandRuntime.cpp)
- [NativeDependencyMutation.cpp: Resolution and lock publication](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeDependencyMutation.cpp)
- [Resolver.cpp: Registry constraints, Git selectors, and graph resolution](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/Resolver.cpp)
- [ProjectMutation.cpp: Journaled project state changes](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/util/ProjectMutation.cpp)

## Related documentation

- [`vix add`](/docs/toolchain/commands/add/)
- [`vix remove`](/docs/toolchain/commands/remove/)
- [`vix install`](/docs/toolchain/commands/install/)
- [`vix build`](/docs/toolchain/commands/build/)
- [`vix upgrade`](/docs/toolchain/commands/upgrade/)
- [Dependencies](/docs/toolchain/dependencies/)
- [Registry](/docs/toolchain/registry/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [`vix.lock`](/docs/toolchain/manifests/vix-lock/)
- [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/)
- [Diagnostics](/docs/diagnostics/)
