# M0000: Manifest diagnostic

`manifest.unrecognized` is a manifest diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

A manifest operation failed without evidence sufficient for a narrower manifest identity. The retained parser or validation message is needed to identify the file, table, field, or semantic rule involved.

## Required evidence

Manifest issue without a supported narrower predicate. Supported evidence sources: Vix.cpp parser. Permitted severities: error|warning|note.

## Common cause

Examples include unsupported manifest format, missing/unknown fields, wrong types, invalid values or manifest I/O failures. Preserve the exact ParseErrorCode and field path; do not assume a TOML syntax error.

## Example

This TOML parses, but `unknown` is not a supported `[project]` field:

```toml
format = 1

[project]
name = "demo"
unknown = true
```

With this file as `vix.toml`, the installed `vix 3.0.0-dev.127227c` CLI on Linux x86-64 returned status 1 for `vix install --offline` and printed:

```console
error[M0000]: unknown field
  --> vix.toml:5:1
  = note: field: project.unknown
```

The retained field path identifies what to correct. This is a semantic manifest rejection, not a TOML syntax error.

## What to check

There is no universal correction. Address the observed issue after reviewing its evidence. Do not change source or configuration based only on this fallback code.

## Limits of this classification

The code applies only where the existing adapter establishes its category/identity. Other routes can preserve a category fallback and the original structured issue. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not identify the field. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L37)
- [`src/project/native/NativePackageInstallCommand.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativePackageInstallCommand.cpp#L113)
- [`src/diagnostics/IssueAdapters.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp#L93)

<a id="related-diagnostics"></a>

## Related documentation

- [M1001](/docs/diagnostics/M1001/)
- [M1002](/docs/diagnostics/M1002/)
