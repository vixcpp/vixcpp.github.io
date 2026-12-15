# Executable plugins

An executable plugin is a separately installed native project with a small `vix.plugin.toml` contract. The plugin manifest names one public command and one executable target from its `vix.toml`. It does not introduce a new language, overwrite built-in commands, or change a consuming project's package graph.

`vix plugin install <git-url>` explicitly acquires a selected Git revision, validates the plugin and its native dependency closure, locks its packages, builds its named executable, and publishes a managed installation generation. `--branch`, `--tag`, and `--commit` select a Git revision; a full commit ID is the most specific source reference. `vix plugin list`, `update <name>`, and `remove <name>` inspect and manage installed plugins. The CLI retains a prior valid generation if a new build fails rather than treating a partial build as installed.

The plugin executable receives arguments according to its own command contract. Vix.cpp forwards tokens rather than evaluating a shell script. The plugin still runs with your user privileges and may read or write files or access the network as that user. Verified content identity does not establish that third-party code is safe. Review its source, dependencies, and selected revision before installation or update. Workspace activation alone never installs or updates a plugin.

Use the [plugin command reference](/docs/toolchain/commands/plugin/) for exact syntax and the [manifest reference](/docs/toolchain/manifests/vix-plugin-toml/) for all accepted fields. Plugin build and runtime support is bounded by the published host distribution and its compatible compiler, SDK, and operating system.

## Source code

- [Managed.hpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/plugins/Managed.hpp) declares manager entry points.
- [Managed.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/plugins/Managed.cpp) implements acquisition, activation and dispatch.

## Related documentation

- [`vix plugin`](/docs/toolchain/commands/plugin/)
- [`vix.plugin.toml`](/docs/toolchain/manifests/vix-plugin-toml/)
- [Native build system](/docs/toolchain/build-system/)
