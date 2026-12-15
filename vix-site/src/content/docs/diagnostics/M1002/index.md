# M1002: Manifest missing

`manifest.missing` is a manifest diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

A project operation requiring `vix.toml` did not find it in the selected project context. Standalone source commands have a separate path and do not necessarily require a manifest.

## Required evidence

Vix.cpp project requires absent vix.toml. Supported evidence sources: Vix.cpp project discovery. Permitted severities: error.

## Common cause

Package installation was invoked without the required native project manifest.

## Example

In an empty directory, the installed `vix 3.0.0-dev.127227c` CLI on Linux x86-64 returned status 1 for `vix install --offline` and printed:

```console
error[M1002]: native project requires vix.toml
```

The command needs a native project manifest even when offline. Direct execution of a standalone C++ source uses a different workflow.

## What to check

Select the actual native project directory or initialize a valid project using the existing documented workflow; do not create an empty manifest as a substitute.

## Limits of this classification

The code applies only where the existing adapter establishes its category/identity. Other routes can preserve a category fallback and the original structured issue. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: standalone source does not require manifest. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L60)
- [`src/project/native/NativePackageInstallCommand.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativePackageInstallCommand.cpp#L103)

<a id="related-diagnostics"></a>

## Related documentation

- [M0000](/docs/diagnostics/M0000/)
- [B1001](/docs/diagnostics/B1001/)
