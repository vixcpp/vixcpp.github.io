# `vix init`

`vix init` adopts the current directory as a native Vix.cpp project. It does not move source files or guess which existing files belong to a target. Review the generated `vix.toml` and declare the actual source paths before building an existing codebase.

Use `vix new <path>` for a new or empty destination. `init` has no positional path parameter in the released CLI; change into the intended directory first. A malformed or incompatible existing manifest remains a configuration problem for the [manifest validator](/docs/toolchain/manifests/vix-toml/), not a reason for Vix.cpp to replace it silently.

On the published Linux x86-64 3.0.0 CLI, running `vix init` in an empty temporary directory returned status 0 and printed `Initialized native project: vix.toml`. The generated file contained `format = 1`, a project name derived from that directory, C++20, and `targets = []`. A subsequent `vix build` returned status 2 with `error[B0000]: Native build failed` and the note `native project has no buildable targets`. Add a target with real source paths before building. This is the intended adoption workflow, not a failed initialization.

## Source at the documented revision

[src/commands/InitCommand.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/InitCommand.cpp).
