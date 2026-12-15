# M1002 — Manifest missing

`manifest.missing` is a manifest diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

A project operation requiring `vix.toml` did not find it in the selected project context. Standalone source commands have a separate path and do not necessarily require a manifest.

## Required evidence

Vix.cpp project requires absent vix.toml. Supported evidence sources: Vix.cpp project discovery. Permitted severities: error.

## Common cause

Package installation was invoked without the required native project manifest.

## Example

```text
Native install fixture: select a directory without vix.toml.
```

This is a representative input or fixture, not a transcript of a successful external operation.

## What to check

Select the actual native project directory or initialize a valid project using the existing documented workflow; do not create an empty manifest as a substitute.

## Limits of this classification

The code applies only where the existing adapter establishes its category/identity. Other routes can preserve a category fallback and the original structured issue. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: standalone source does not require manifest. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Verified Toolchain execution

Using the published Linux x86-64 Vix 3.0.0 archive in an isolated project directory, `vix install` exited with status 1. The diagnostic portion of stderr was:

```text
error[M1002]: native project requires vix.toml
```

The activity timer, when present, is omitted from this excerpt; it does not change the diagnostic evidence.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L60)
- [`src/project/native/NativePackageInstallCommand.cpp` — Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativePackageInstallCommand.cpp#L103)

<a id="related-diagnostics"></a>

## Related documentation

- [M0000](/docs/diagnostics/M0000/)
- [B1001](/docs/diagnostics/B1001/)
