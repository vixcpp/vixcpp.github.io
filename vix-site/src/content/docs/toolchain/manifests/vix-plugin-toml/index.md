# `vix.plugin.toml`

An executable plugin declares its public command name and native executable target in a small root manifest:

```toml
format = 1
name = "inspect"
target = "inspect"
```

These are the only three recognized fields. `format` must be the integer `1`. `name` is validated as a plugin command and may not be a reserved built-in name. `target` must name an executable target in the same repository's `vix.toml`; a library or missing target is rejected. The repository needs a native project manifest for building. A `vix.package.toml` is optional for a minimal executable plugin.

The plugin manager acquires a selected Git revision, validates the manifest and complete native dependency closure, builds the executable, and records the installation. A plugin runs with the invoking user's privileges. The manifest does not grant sandboxing, declare hidden network permissions, or change Vix.cpp's built-in command grammar. See [`vix plugin`](/docs/toolchain/commands/plugin/) for installation and lifecycle operations.

## Field path lookup

| Field path | Value | Contract |
| --- | --- | --- |
| <a id="field-format"></a>[`format`](#field-format) | integer | Required plugin grammar version `1`. |
| <a id="field-name"></a>[`name`](#field-name) | string | Required public plugin command name; reserved built-in names are rejected. |
| <a id="field-target"></a>[`target`](#field-target) | string | Required executable target name in the same repository’s `vix.toml`. |

<a id="source-at-the-documented-revision"></a>

## Source code

- [Managed.cpp, which validates and installs managed plugins](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/plugins/Managed.cpp)

## Related documentation

- [Manifest reference](/docs/toolchain/manifests/)
