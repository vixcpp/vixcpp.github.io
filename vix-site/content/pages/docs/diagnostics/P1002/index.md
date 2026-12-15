# P1002 — Offline package content unavailable

`package.offline_content_missing` is a package diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The lock identifies package content that is not present in the verified local content store for offline use. The lock is not thereby invalid. Online acquisition can populate the content if the source remains available and authenticated lifecycle policy permits it.

## Required evidence

Locked content unavailable offline. Supported evidence sources: Vix.cpp content store. Permitted severities: error.

## Common cause

Required immutable package content is absent from the local content store during offline use.

## Example

```text
Structured fixture: NativePackageInstallIssue{code = offline_content_missing, subject = "example/package", message = "offline content unavailable"}.
```

This is a representative input or fixture, not a transcript of a successful external operation.

## What to check

Provision the verified package content using an authorized connected workflow, then retry offline. Do not bypass integrity checks.

## Related diagnostics

[P0000](/docs/diagnostics/P0000/), [P1001](/docs/diagnostics/P1001/)

## Limits of this classification

The code applies only where the existing adapter establishes its category/identity. Other routes can preserve a category fallback and the original structured issue. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not prove lock invalid. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Source at the documented revision

[Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L62). [Classification or emission: `src/diagnostics/IssueAdapters.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp#L117).
