# Commands as developer intentions

The CLI research began with a question about vocabulary: should a user-facing command describe the developer's intended action, or expose the mechanism used to perform it? The candidate model chose the action. `build`, `run`, `test` and package commands name ordinary work; options modify that work. A compiler flag, backend cache setting or process launcher may still exist internally without becoming a top-level Vix command.

## A boundary for command options

The research classified candidate controls into ordinary Vix intent, generic C++ development controls, explicit compatibility escape hatches, internal engine knobs and historical or application-specific behavior. This classification avoided giving two spellings to the same concept and avoided teaching users a backend's implementation details as though they were the Vix project model.

The resulting contract kept a separate path for compatibility. Native `vix.toml` projects use Vix's build model; an external CMake project has a distinct adapter. An explicit backend escape hatch can expose a necessary backend option without making that option part of every native project's vocabulary. This distinction still matters even if the native engine changes again.

The historical contract is not itself an up-to-date CLI manual. It grew through later additions, and some early retired-syntax statements differ from later supported behavior. For example, the installed `vix` executable accepts direct source execution. The [current Toolchain guide](/docs/toolchain/) and each command's page describe the actual supported syntax. The command decision explains *why* the interface is organized as it is; it should not be used to infer an option absent from current help.

## Provenance and status

`VIX_CLI_CONTRACT_RESEARCH.md` is explicitly research, with unresolved decisions. `VIX_CLI_CONTRACT.md` was marked frozen for its development stage; it is a historical design record, not a substitute for the current implementation and installed CLI. The audited source for this publication is [the CLI submodule at `076a8be`](https://github.com/vixcpp/cli/tree/076a8be52e91219d7ed5425770acf73f28750440). The installed executable identifies itself as `vix 3.0.0-dev.127227c` and must be evaluated separately.

The [audited Build command implementation](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/BuildCommand.cpp) is one current implementation point, not the historical contract itself.

See [build-state ownership](/engineering/decisions/build-state/), [Toolchain documentation](/docs/toolchain/) and [diagnostic design](/engineering/research/diagnostics/).
