# `vix plugin`

`vix plugin` manages explicitly selected executable plugins from Git source. An install acquires a verified source revision, validates `vix.plugin.toml` and the native project, resolves and locks its dependencies, builds the named executable in Release mode, and records an owned installation generation. It does not install a plugin merely because a workspace was opened or a project dependency was added.

```sh
vix plugin install https://github.com/example/vix-tool.git --tag v1.0.0
vix plugin list
vix plugin update tool
vix plugin remove tool
```

`install` accepts one Git selector: `--branch <name>`, `--tag <name>`, or `--commit <full-id>`. `update <name>` resolves a new allowed revision for an installed plugin; `remove <name>` removes the managed installation; `list` reports installed plugins. The plugin's executable runs with the user's process privileges when invoked. Review its source and dependency closure before installation; content verification proves what was acquired, not that third-party code is harmless.

The plugin manifest contains only `format`, `name`, and `target`, and the target must name a native executable. See the [plugin manifest reference](/docs/toolchain/manifests/vix-plugin-toml/) for exact fields and the [plugin guide](/docs/toolchain/plugins/) for command forwarding and lifecycle limits.

## `install`

`vix plugin install <git-url> [--branch <name> | --tag <name> | --commit <full-id>]` accepts a credential-free Git locator and at most one selector. When no selector is supplied, the manager discovers the repository's default branch. It resolves that selector to an immutable commit, admits verified canonical source content to the local store, and rejects symbolic links in the plugin source. It then reads `vix.plugin.toml`, checks that its `target` is an executable in `vix.toml`, resolves and locks dependencies, installs those exact dependencies, and builds the target in Release mode. A plugin installation can execute compiler and build-time code as the current user; source integrity is not a sandbox.

An installed command name cannot collide with a built-in command. If that name is already owned by another repository, installation fails instead of silently replacing it. The active executable has a recorded digest, exact source commit, lock, host identity, and generation. A failed build does not publish the incomplete generation as the active command.

## `list`

`vix plugin list` takes no operands and prints each installed plugin name and exact source commit. It reads the managed local catalog; it does not contact Git or build a project.

## `update`

`vix plugin update <name>` reacquires the repository recorded for that installed plugin using its recorded selector. A branch or tag may resolve to a newer commit; a fixed commit remains fixed. The update cannot rename the plugin or change its source repository. It replaces the active generation only after the new executable, dependency lock, runtime closure, and metadata pass validation.

## `remove`

`vix plugin remove <name>` removes that name from the managed catalog and retires the owned generation. It does not edit a project's package manifest or `vix.lock`. The operation requires an installed plugin with that name.

Management commands take an exclusive local catalog lock. They report a busy or damaged catalog rather than race a concurrent mutation. The plugin manager maintains leases for running generations so their files are not retired while a command still uses them. The exact storage path may depend on the user's data directory; it is not a public API for callers to edit.

## Executing an installed command

`vix <plugin-name> <arguments...>` launches the recorded executable for the current host. Vix verifies its recorded digest before execution, forwards all following argument tokens unchanged, inherits interactive output and input, forwards interrupts, and returns the plugin process's exit status. The plugin runs with the user's privileges and can access the user's files and network under normal operating-system permissions. Vix does not promise isolation, prompt for plugin permissions, or reinterpret plugin arguments as built-in global options. `vix help <plugin-name>` reports the installed revision and forwarding rule.

<a id="source-at-the-documented-revision"></a>

## Source code

- [src/plugins/Managed.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/plugins/Managed.cpp)

## Related documentation

- [Toolchain documentation](/docs/toolchain/)
