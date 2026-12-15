# P1001 — Package lock missing

`package.lock_missing` is a package diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

A locked package operation requires `vix.lock`, but no usable lockfile was found. This says nothing about whether the package bytes are available remotely or locally; first establish the intended project and lock-generating workflow.

## Required evidence

Locked package operation requires absent lock. Supported evidence sources: Vix.cpp package resolver. Permitted severities: error.

## Common cause

Installation requires a package lock that is unavailable.

## Example

```text
Structured fixture: NativePackageInstallIssue{code = lock_missing, subject = "vix.lock", message = "package lock missing"}.
```

This is a representative input or fixture, not a transcript of a successful external operation.

## What to check

Restore or regenerate the lock through the supported dependency workflow. Do not hand-invent resolved package hashes or versions.

## Limits of this classification

The code applies only where the existing adapter establishes its category/identity. Other routes can preserve a category fallback and the original structured issue. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not prove content unavailable. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Verified Toolchain execution

The isolated project declared an exact Registry requirement in a valid `vix.toml` and had no `vix.lock`. No Registry connection was needed for this offline check.

Using the published Linux x86-64 Vix 3.0.0 archive in an isolated project directory, `vix install --offline` exited with status 1. The diagnostic portion of stderr was:

```text
error[P1001]: install requires a valid current lock; lock state is 1
  = note: subject: /tmp/vix-doc-diagnostics/lock_missing/vix.lock
```

The activity timer, when present, is omitted from this excerpt; it does not change the diagnostic evidence.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L61)
- [`src/diagnostics/IssueAdapters.cpp` — Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp#L115)

<a id="related-diagnostics"></a>

## Related documentation

- [P0000](/docs/diagnostics/P0000/)
- [P1002](/docs/diagnostics/P1002/)
