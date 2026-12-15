# `vix upgrade`

`vix upgrade` is **experimental**. Its managed installation path checks official signed release metadata and verifies the selected artifact before changing a managed installation. It does not silently take ownership of a copy installed by an operating-system package manager or one extracted into an arbitrary directory. Unsupported operations must fail before changing the active distribution.

The available upgrade path depends on the host platform and how Vix.cpp was installed. Where a managed path is unavailable, download and verify a newer complete archive from [Downloads](/downloads/) and install it side by side. Keep the previous version until the new CLI and SDK have been checked together. A source or trust failure must not be treated as a successful upgrade. Manual archives and externally managed installations remain under their owner's update policy. Republishing the same software version with a newer signed distribution sequence does not by itself make an experimental client capable of automatic migration; replace such an archive manually.

The published Linux x86-64 3.0.0 executable, run from an isolated manually extracted archive with an empty user data directory, returned status 1 before any installation mutation:

```text
warning: vix upgrade is experimental
error[T0000]: This Vix installation is not managed. Update a manually extracted distribution by replacing its archive, or use its external package manager.
```

On Windows, the managed self-upgrade path currently rejects the operation before activation. This limitation does not affect direct execution of the complete Windows archive. The [T0000 diagnostic](/docs/diagnostics/T0000/) records the Toolchain fallback; its instance message identifies this particular unsupported installation mode.

<a id="source-at-the-documented-revision"></a>

## Source code

- [src/commands/UpgradeCommand.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/UpgradeCommand.cpp)

## Related documentation

- [Toolchain documentation](/docs/toolchain/)
