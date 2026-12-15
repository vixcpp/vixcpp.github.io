# `vix publish`

`vix publish` prepares the current Registry package described by `vix.package.toml`, validates its identity and content, and publishes an immutable version to the configured Registry. The package object digest and signed metadata contract are verified by the Registry protocol. A successful identical publication reports that the version is up to date; an existing version cannot be replaced with different content.

For the official Registry, an interactive terminal can open the existing browser-assisted authorization flow. The CLI displays the configured frontend authorization URL and a short public code, waits for explicit approval, and reports the final package URL when publication succeeds. The waiting duration is measured. Authorization is bound to the Registry, publisher, package, version, and content digest; merely being signed in does not approve publication.

`VIX_REGISTRY_TOKEN` supplies a noninteractive token for CI. Private Registries can use `publishing.toml` and a configured token environment variable. A CI run must not wait indefinitely for a browser. Keep tokens outside manifests, logs, and source control. A denied, expired, or interrupted authorization does not publish a version.

The default terminal line is concise, for example `Published publisher/package@1.0.0`; verbose mode includes the content digest. Publication is externally visible and requires publisher permission. See the [package contract](/docs/toolchain/manifests/vix-package-toml/) and [Registry guide](/docs/toolchain/registry/) before publishing.

<a id="source-at-the-documented-revision"></a>

## Source code

- [src/commands/PublishCommand.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/PublishCommand.cpp)

## Related documentation

- [Toolchain documentation](/docs/toolchain/)
