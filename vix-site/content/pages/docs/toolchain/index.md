# Toolchain

The Vix.cpp Toolchain creates, builds, runs, tests, and manages C++ projects. A standalone source file can be run directly. A native project uses `vix.toml` to declare targets and relationships. The installed CLI selects its matching SDK, while the application owns its own declared packages and runtime dependencies.

On the qualified Linux native scope, Vix.cpp plans and executes native targets through the Vix.cpp Engine without CMake or Ninja. Projects that explicitly require external CMake-config targets use a compatibility route, and external CMake projects remain supported through an adapter. This distinction is a backend capability boundary, not a different package manager.

Read [commands](/docs/toolchain/commands/), [manifests](/docs/toolchain/manifests/), and [dependencies](/docs/toolchain/dependencies/) for the primary workflows. [Diagnostics](/docs/diagnostics/) explains how the CLI reports evidenced failures.
