# `vix remove`

`vix remove` deletes one **direct** package requirement from a native project's `vix.toml`. It also detaches that requirement's target uses and prunes the `vix.lock` graph to nodes still reachable from other roots. It does not delete acquired package content, erase a shared cache, or edit C++ source files.

```text
vix remove <publisher>/<package> [--registry <id>]
vix remove <git-url>
```

This page describes Vix checkout `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`, CLI source `076a8be52e91219d7ed5425770acf73f28750440`, and local execution on Linux x86-64 with installed `vix 3.0.0-dev.127227c`. The installed executable identifies a different development revision from the audited checkout.

## Command help and identity

The installed `vix help remove` and `vix remove --help` returned the same public help:

```console
$ vix remove --help
Usage:
  vix remove <publisher>/<package> [--registry <id>]
  vix remove <git-url>

Remove a root package requirement from the current project.
```

For a Registry root, the identity is the logical Registry plus `publisher/package`. Omitted `--registry` means the default logical Registry `vix`. For a Git root, pass the repository URL used by its requirement; this form does not accept `--registry`. The command matches **source identity**, not a project alias or an exported target. A transitive package that is not a root cannot be selected directly. There is no public local-directory, archive, version, or bulk-remove form.

## Remove one root from a shared graph

Suppose an application directly requires libraries A and B, and both require library C:

```text
application
├── A
│   └── C
└── B
    └── C
```

Removing A deletes only its direct `[[packages]]` declaration and target uses. The lock still needs B and C. Removing B afterward leaves no direct requirements and removes the lock. C is transitive, so it cannot be selected directly by `vix remove` while B still requires it. The command does not garbage-collect global cached objects or rewrite source that includes A's headers. Such source may fail at the next build until it is updated.

Use the exact Registry identity, including `--registry <id>` for a nondefault logical Registry, or the Git URL originally declared as a root. Review the manifest and lock diff after removal. For a different version requirement of the *same* package, edit the manifest and run [`vix update`](/docs/toolchain/commands/update/); a repeated `vix add` with a conflicting alias does not replace it.

## How the lock is pruned

With roots remaining, removal requires a **current, valid** `vix.lock`. The command removes the selected root from a copy of that lock, follows every dependency edge still reachable from the other roots, deletes unreachable node records, updates the root-requirements digest, and validates the resulting graph. It does not re-run version selection or replace an unaffected locked Registry version, Git commit, or content digest. In the graph above, C stays because B still reaches it. A transitive package cannot be removed directly while another package requires it; change that package's requirements or remove its root instead.

If the selected root is the last one, the command removes its manifest entry and target uses and deletes the lockfile. The installed CLI completed this last-root operation even when the lockfile was already missing. It is therefore unsafe to assume that a missing lock blocks every removal; it blocks the **prune-with-roots-remaining** path. Neither path deletes cached or materialized package content. A later build or install decides what content the current graph needs.

The project manifest is serialized when a removal succeeds, so whitespace or quote style can change. Unrelated declarations remain semantically present, but byte-for-byte preservation of the manifest is not a contract. Vix coordinates its own project writers with a lock and publishes manifest/lock changes through a journaled transaction with rollback and recovery paths. Filesystem faults, interruption, or writers ignoring that lock still warrant inspecting both files; do not treat the command as a universal filesystem transaction.

## Failure cases

An absent package identity and a transitive-only identity are not direct roots; the command reports [`error[P0000]`](/docs/diagnostics/P0000/) with “the requested package identity is not a root requirement.” Invalid or uppercase Registry identifiers, missing option values, and unsupported options are argument failures reported as [`error[A0000]`](/docs/diagnostics/A0000/). `vix remove` has no `--offline` or bulk-delete option.

When other roots remain, a current lock is required to prune the graph without changing their selections. A missing or invalid lock stops removal; restore or regenerate it before retrying. Removing the final root can delete the lock even when it is already missing. Parse and validation failures do not publish the proposed manifest and lock. Filesystem failures or interruption still warrant inspecting project state; the journal and recovery path are not a guarantee that every external effect was rolled back.

## Public options

| Option | Applies to | Meaning |
| --- | --- | --- |
| [`--registry <id>`](#registry) | Registry identity | Choose a configured logical Registry; default `vix`. |
| [`--help`](#help) | Command help | Print the public usage without mutating a project. |

### Registry

Use `--registry <id>` after `publisher/package`. The value must be a valid logical Registry ID, not a URL. The identity must be declared as a root in that Registry. The option has no short alias and cannot accompany a Git URL. An omitted value or a second unsupported option is an argument error.

### Help

`vix remove --help` prints the help above. It is handled by the CLI's command-help dispatch, not by the removal parser. There is no public `--offline`, `--version`, `--all`, or cache-clean option for this command.

## Related operations

| Operation | Manifest | Lockfile | Package content |
| --- | --- | --- | --- |
| [`vix add`](/docs/toolchain/commands/add/) | Adds a direct requirement and may attach an export. | Resolves a graph. | Does not install content. |
| `vix remove` | Removes a direct requirement and its target uses. | Prunes unreachable nodes or deletes an empty lock. | Does not delete cached or materialized content. |
| [`vix install`](/docs/toolchain/commands/install/) | Preserves declarations. | Requires a current lock for nonempty requirements. | Verifies and materializes the exact graph. |
| [`vix update`](/docs/toolchain/commands/update/) | Preserves declarations. | Resolves all roots again. | Does not itself install the new content. |
| [`vix build`](/docs/toolchain/commands/build/) | Uses declared targets. | Uses or creates required selections according to its build path. | Builds required artifacts; may acquire missing content. |

The table describes the native dependency workflow. Source availability, trust state, filesystem failures, and compatibility backends can still affect each command. Removing a declaration does not invalidate or delete already compiled artifacts by itself; a later build evaluates the changed manifest and lock inputs.

## Source code

- [RemoveCommand.cpp — Public command entry and help](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/RemoveCommand.cpp)
- [PackageCommandRuntime.cpp — Identity parsing and dispatch](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackageCommandRuntime.cpp)
- [NativeDependencyMutation.cpp — Root removal and reachable-node pruning](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeDependencyMutation.cpp)
- [ProjectLockState.cpp — Current-lock validation](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/ProjectLockState.cpp)
- [ProjectMutation.cpp — Journaled project-state publication and recovery](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/util/ProjectMutation.cpp)

## Related documentation

- [`vix add`](/docs/toolchain/commands/add/)
- [`vix install`](/docs/toolchain/commands/install/)
- [`vix update`](/docs/toolchain/commands/update/)
- [`vix build`](/docs/toolchain/commands/build/)
- [Dependencies](/docs/toolchain/dependencies/)
- [Registry](/docs/toolchain/registry/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [`vix.lock`](/docs/toolchain/manifests/vix-lock/)
- [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/)
- [Diagnostics](/docs/diagnostics/)
