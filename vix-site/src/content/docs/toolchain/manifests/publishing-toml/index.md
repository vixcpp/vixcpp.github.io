# `publishing.toml`

Private Registry publication can use `$XDG_CONFIG_HOME/vix/publishing.toml` or `$HOME/.config/vix/publishing.toml`. `VIX_PUBLISH_CONFIG` selects another file. This is user configuration, not package content: do not commit credentials or local operator endpoints into `vix.package.toml`.

The format-1 file accepts `format` and a `[registries]` table. Each `[registries.<id>]` entry requires an HTTPS base `endpoint` and may name `token_env`, an environment variable containing a publication credential. The token value is read from the environment, not written to this file. For example:

```toml
format = 1

[registries.private]
endpoint = "https://registry.example"
token_env = "VIX_PRIVATE_REGISTRY_TOKEN"
```

The logical ID must match the package's declared Registry. Publication rejects an invalid endpoint, unknown ID, missing token, or malformed field rather than attempting another Registry. The official interactive browser-assisted flow is available without this private configuration when its deployed authority and frontend are configured. CI should use `VIX_REGISTRY_TOKEN` or the configured token environment mechanism and must not enter an interactive browser wait.

| Field | Requirement | Meaning |
| --- | --- | --- |
| `format` | Required integer `1` | Configuration grammar. |
| `[registries.<id>].endpoint` | Required HTTPS URL | Publication API base for that logical Registry. |
| `[registries.<id>].token_env` | Optional valid environment-variable name | Where the CLI reads the token value at invocation time. |

The file selects an endpoint and names a credential source. It is not itself a credential store. An explicit `VIX_PUBLISH_CONFIG` path that cannot be read is an error, not permission to silently publish elsewhere.

## Field path lookup

| Field path | Value | Contract |
| --- | --- | --- |
| <a id="field-format"></a>[`format`](#field-format) | integer | Required private publication configuration grammar version `1`. |
| <a id="field-registries-id-endpoint"></a>[`registries.<id>.endpoint`](#field-registries-id-endpoint) | HTTPS URL | Required publication API base for the named logical Registry. |
| <a id="field-registries-id-token-env"></a>[`registries.<id>.token_env`](#field-registries-id-token-env) | environment variable name | Optional name of the variable supplying a publication token; the token itself is not stored here. |

<a id="source-at-the-documented-revision"></a>

## Source code

- [PackagePublication.cpp, which reads publication settings](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackagePublication.cpp)

## Related documentation

- [Manifest reference](/docs/toolchain/manifests/)
