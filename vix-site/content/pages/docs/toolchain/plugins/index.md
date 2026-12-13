# Executable plugins

Plugins are separately installed native executables that extend Toolchain commands. `vix plugin install <git-url>` fetches and builds an explicitly selected source, so the source and its dependencies must be trusted. `vix plugin list`, `update`, and `remove` manage installed plugins under their existing names.

The CLI owns installation and invocation; a plugin is not a hidden built-in command and does not change the native project's dependency graph. Open a workspace or run an unrelated Vix command without triggering a plugin installation. Consult `vix plugin --help` for supported Git revision selectors and platform-specific installation behavior.
