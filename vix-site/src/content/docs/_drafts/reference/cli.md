# Vix 3 CLI Reference

The Vix CLI coordinates common source, project, build, test and package workflows without changing the C++20 programming language. This reference records the command names that belong to the new-generation platform rather than restoring Vix2's historical module or deployment commands. Exact option flags, aliases and generated file formats must be read from the **installed Vix 3 executable** and its versioned implementation; a command list by itself does not prove every configuration has been exercised.

| Command | Purpose |
| --- | --- |
| `vix new` | Create a new project |
| `vix init` | Initialize a project in an existing workspace |
| `vix build` | Build project targets |
| `vix run` | Execute a target or supported source-file workflow |
| `vix dev` | Development build/run workflow |
| `vix test` | Run the supported test workflow |
| `vix add` | Add a project dependency |
| `vix remove` | Remove a project dependency |
| `vix update` | Resolve newer dependency versions |
| `vix install` | Materialize the project's locked dependencies |
| `vix publish` | Submit a package through its configured publishing authority |
| `vix upgrade` | Upgrade the Vix installation according to the installed tool's contract |

## Inspect the current command surface

```bash title="Terminal — inspect an installed Vix 3 release"
vix --version
vix help
vix build --help
vix run --help
vix test --help
vix publish --help
```

The commands above are introspection, not an asserted output transcript. Before copying an advanced flag from any example, check whether the installed release actually advertises it and whether it applies to a native or external CMake project. When reporting a CLI bug, preserve the exact command, project context, compiler output, stdout, stderr and exit code. A run failure caused by a missing linked native library is different from a package-resolution failure or a `Result` error inside a running program.

## Common workflows

```bash title="Terminal — project and packages"
vix new utility
cd utility
vix build
vix run
vix test
vix add publisher/package
vix install
```

`publisher/package` is a placeholder syntax illustration and does not imply that the name resolves in any configured Registry. `vix publish` requires an actual package manifest and configured authority; server-side acceptance must be distinguished from subsequent public discovery. Do not run `vix update` when the intention is merely to materialize an existing lockfile. See [Projects](/docs/projects), [Dependencies](/docs/projects/dependencies) and [Publishing](/docs/projects/publishing-packages).

## Commands not restored from Vix2

Do not document `vix repl`, `vix note`, `vix modules`, `vix deploy` or `vix doctor production` as current Vix 3 commands merely because they existed in the historical generation. Likewise the old `vix tests` form is not the new `vix test` contract without an explicitly verified compatibility alias. The same discipline applies to `vix.app`, old SDK profiles and historical Git URL workflows: use only behavior admitted by the new release. Read [the Vix 3 introduction](/docs) for the programming-platform model and [Internals](/docs/internals) for how tooling relates to the Standard and Domains.
