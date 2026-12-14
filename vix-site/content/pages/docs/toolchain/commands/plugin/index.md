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
