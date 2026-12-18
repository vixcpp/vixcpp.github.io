# `vix install`

`vix install` acquires and materializes the exact dependency graph recorded in a native project's `vix.lock`. It validates that lock against `vix.toml`, verifies content, and makes packages available to [`vix build`](/docs/toolchain/commands/build/). It does not resolve new versions, edit the manifest or lock, or compile targets.

This page audits Vix `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6` and CLI `076a8be52e91219d7ed5425770acf73f28750440`. Local Linux tests used the separately installed `vix 3.0.0-dev.127227c`.

## Public syntax

```console
$ vix install --help
Usage:
  vix install [--offline]

Materialize the exact package graph in vix.lock.
  --offline   Use verified local locked content only; never access package sources.
```

Run it in a native project directory. `--offline` is the only install-specific option and can occur once. Package names and unsupported options are rejected. The public CLI handles `--help` before the command parser.

## Install a locked project

In an existing native project, `vix.toml` declares direct requirements, target export uses, and project targets. Its generated `vix.lock` records the exact resolved Registry versions or Git commits, graph edges, and content digests. Keep both files when sharing the project. From its root, run:

```console
$ vix install
$ vix build
$ vix run
```

Install checks the manifest and lock, obtains missing package content, verifies it, and materializes the locked graph for the native build engine. It does not compile targets; the subsequent build does. A second install can reuse verified content. If the project has package declarations but no current lock, resolve them with [`vix update`](/docs/toolchain/commands/update/) rather than expecting install to choose versions. Inspect the [manifest](/docs/toolchain/manifests/vix-toml/) and [lockfile](/docs/toolchain/manifests/vix-lock/) references for the complete formats.

## Selection, integrity, and storage

The manifest declares root requirements and target uses. The lock records selected Registry versions or Git commits, dependency edges, node identities, and content digests. Install requires a **current** lock whose root requirements match the manifest. It does not repair a missing or stale lock. [`vix update`](/docs/toolchain/commands/update/) re-resolves requirements; [`vix add`](/docs/toolchain/commands/add/) declares another root.

The shared content store currently uses `XDG_CACHE_HOME/vix/package-content` or, if unset, `HOME/.cache/vix/package-content`. Verified content is materialized under project `.vix/packages`; native build state is separate under `.vix/build`. These paths describe the audited implementation, not a permanent storage interface. All locked nodes, including transitive dependencies, enter the content plan. Cached objects are inspected against their content IDs.

Online Registry installation loads trusted Registry configuration and authenticated metadata. It compares a locked version and digest with current release metadata and refuses revoked versions, including cached ones. Git content is acquired by locked commit. The lock fixes dependency selection, not binary reproducibility across compilers, targets, or toolchains. Integrity and publisher trust do not establish code safety. Package source can be compiled later by the build engine.

## Offline mode

`--offline` forbids Registry and Git source acquisition. It still requires a current lock and every required content object locally. The installer validates cached objects against their content IDs and checks authenticated local revocation state. Missing content produces [`error[P1002]`](/docs/diagnostics/P1002/); acquire it online before retrying offline. Corrupt content is not silently reused. An offline client cannot learn a new revocation while disconnected, but a previously authenticated revocation remains effective. `--offline` is a content availability policy, not a way to bypass Registry trust.

## Lock states and failures

A project without package requirements and without a lock returns `nothing to install`. With declared packages, these states are rejected before a successful installation:

| Input | Observed diagnostic | Recovery |
|---|---|---|
| Missing lock | [`error[P1001]`](/docs/diagnostics/P1001/) | Resolve a graph and keep its lock |
| Empty lock | [`error[M0000]`](/docs/diagnostics/M0000/) | Restore a valid lock |
| Malformed TOML | [`error[M1001]`](/docs/diagnostics/M1001/) | Correct or regenerate it |
| Changed requirement | [`error[P0000]`](/docs/diagnostics/P0000/) | Re-resolve against the manifest |
| Obsolete lock with no requirements | [`error[P0000]`](/docs/diagnostics/P0000/) | Review and remove obsolete state |
| Missing `vix.toml` | [`error[M1002]`](/docs/diagnostics/M1002/) | Run in a native project |

A missing or stale lock cannot be repaired by install. An invalid argument produces [`error[A0000]`](/docs/diagnostics/A0000/) and status 2. Lock validation failures generally leave manifest and lock bytes unchanged. Acquisition or later materialization may leave cached objects or some project package directories after a failure; content state has no unconditional rollback guarantee. Correct the cause, retry, and inspect project state before building.

## Options

| Option | Effect |
|---|---|
| [`--offline`](#offline) | Use verified local locked content without package source access. |
| [`--help`](#help) | Display public command help. |

### `--offline`

The option takes no value and has no short alias. Repeating it fails validation. Without it, Registry nodes trigger current authenticated lifecycle checks, and missing content may be acquired. Git-only online installation does not require Registry configuration. Other package-specific options are not public install options.

### `--help`

The public CLI intercepts `--help` and `vix help install` to display the usage shown above. It does not install packages. Global CLI behavior is documented under [Global command options](/docs/toolchain/commands/global/).

## Dependency lifecycle

| Command | Manifest roots | Lock selection | Acquired content | Build artifacts |
|---|---|---|---|---|
| [`vix add`](/docs/toolchain/commands/add/) | Adds one | Resolves graph | No installation | Unchanged |
| [`vix remove`](/docs/toolchain/commands/remove/) | Removes one | Prunes graph | Retained | Not rebuilt immediately |
| `vix install` | Unchanged | Requires current lock | Acquires and materializes | Not compiled |
| [`vix update`](/docs/toolchain/commands/update/) | Unchanged | Re-resolves graph | No installation | Not rebuilt immediately |
| [`vix build`](/docs/toolchain/commands/build/) | Unchanged | Consumes dependency state | Uses available packages | Constructs targets |

Network need depends on source and cache state. Cached content is not automatically deleted by remove or update.

## Source code

- [NativePackageInstallCommand.cpp: Public dispatch and source checks](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativePackageInstallCommand.cpp)
- [NativePackageInstall.cpp: Lock validation, acquisition, materialization](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativePackageInstall.cpp)
- [ProjectLockState.cpp: Manifest and lock agreement](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/ProjectLockState.cpp)
- [PackageContentAcquisition.cpp: Locked content planning](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackageContentAcquisition.cpp)

## Related documentation

- [`vix add`](/docs/toolchain/commands/add/)
- [`vix remove`](/docs/toolchain/commands/remove/)
- [`vix update`](/docs/toolchain/commands/update/)
- [`vix build`](/docs/toolchain/commands/build/)
- [Dependencies](/docs/toolchain/dependencies/)
- [Registry](/docs/toolchain/registry/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [`vix.lock`](/docs/toolchain/manifests/vix-lock/)
- [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/)
- [Diagnostics](/docs/diagnostics/)
