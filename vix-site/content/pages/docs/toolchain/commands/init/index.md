# `vix init`

`vix init` adopts the current directory as a native Vix.cpp project. It does not move source files or guess which existing files belong to a target. Review the generated `vix.toml` and declare the actual source paths before building an existing codebase.

Use `vix new <path>` for a new or empty destination. `init` has no positional path parameter in the released CLI; change into the intended directory first. A malformed or incompatible existing manifest remains a configuration problem for the [manifest validator](/docs/toolchain/manifests/vix-toml/), not a reason for Vix.cpp to replace it silently.
