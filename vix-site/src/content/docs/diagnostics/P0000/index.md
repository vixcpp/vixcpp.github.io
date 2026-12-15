# P0000: Package diagnostic

`package.unrecognized` is a package diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

Dependency or package processing failed without a supported narrower package identity. The notes may identify an unavailable version, a constraint conflict, a revoked lock entry, or a verified-content failure. Preserve those distinctions instead of treating every P0000 as “package not found.”

## Required evidence

Package issue without a supported narrower predicate. Supported evidence sources: Vix.cpp package resolver. Permitted severities: error|warning|note.

## Common cause

Examples include invalid/stale locks, content acquisition or materialization failures, corrupt cached content and dependency mutation issues. `lock_missing` and `offline_content_missing` have P1001/P1002; other structured issue codes remain available without inventing more precise display codes.

## Example

If a package operation reports that the existing lock is stale, the current catalog uses `P0000` unless a narrower identity applies. Read the accompanying lock-state note before deciding whether to update the dependency graph. This identity does not say that package content is unavailable.

## What to check

There is no universal correction. Address the observed issue after reviewing its evidence. Do not change source or configuration based only on this fallback code.

## Limits of this classification

The code applies only where the existing adapter establishes its category/identity. Other routes can preserve a category fallback and the original structured issue. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not identify a particular package. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L39)
- [`src/project/native/PackagePublication.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackagePublication.cpp#L590)
- [`src/project/native/NativePackageInstallCommand.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativePackageInstallCommand.cpp#L94)
- [`src/plugins/Managed.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/plugins/Managed.cpp#L65)
- [`src/diagnostics/IssueAdapters.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp#L59)

<a id="related-diagnostics"></a>

## Related documentation

- [P1001](/docs/diagnostics/P1001/)
- [P1002](/docs/diagnostics/P1002/)
