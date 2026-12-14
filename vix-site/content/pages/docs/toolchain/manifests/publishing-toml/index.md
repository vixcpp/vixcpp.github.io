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
