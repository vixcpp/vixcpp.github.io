# Toolchain

The Vix.cpp Toolchain creates, builds, runs, tests, and manages C++ projects. A standalone source file can be run directly. A native project uses `vix.toml` to declare targets and relationships. The installed CLI selects its matching SDK, while the application owns its own declared packages and runtime dependencies.

On qualified Linux x86-64 hosts, ordinary native projects use the Vix Engine without requiring CMake or Ninja. Other published hosts currently use a generated CMake compatibility backend for native manifests; they require CMake and Ninja in addition to a suitable compiler. Projects that explicitly require external CMake-config targets use a compatibility route, and external CMake projects remain supported through an adapter. This distinction is a backend capability boundary, not a different package manager.

Read [commands](/docs/toolchain/commands/), [manifests](/docs/toolchain/manifests/), and [dependencies](/docs/toolchain/dependencies/) for the primary workflows. [Diagnostics](/docs/diagnostics/) explains how the CLI reports evidenced failures.

## Source code

- [Vix 3.0.1 Dispatch.cpp](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/commands/Dispatch.cpp) registers built-in commands and shared invocation behavior.
- [Vix 3.0.1 ProjectDiscovery.cpp](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/project/ProjectDiscovery.cpp) selects the project authority for an invocation.

## Related documentation

- [Command index](/docs/toolchain/commands/)
- [Native build system](/docs/toolchain/build-system/)
- [Manifest index](/docs/toolchain/manifests/)
- [Platform support](/docs/platforms/)
