# P1001: Package lock missing

`package.lock_missing` is a package diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

A locked package operation requires `vix.lock`, but no usable lockfile was found. This says nothing about whether the package bytes are available remotely or locally; first establish the intended project and lock-generating workflow.

## Required evidence

Locked package operation requires absent lock. Supported evidence sources: Vix.cpp package resolver. Permitted severities: error.

## Common cause

Installation requires a package lock that is unavailable.

## Example

A native project can declare a package in `[[packages]]` while lacking `vix.lock`. In that state, `vix install --offline` cannot materialize a locked graph and reports `P1001`. The CLI checks the lock state before attempting Registry access. Use the supported dependency resolution workflow to create a current lock; a hand-written placeholder lock is not a substitute.

## What to check

Restore or regenerate the lock through the supported dependency workflow. Do not hand-invent resolved package hashes or versions.

## Limits of this classification

The code applies only where the existing adapter establishes its category/identity. Other routes can preserve a category fallback and the original structured issue. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not prove content unavailable. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L61)
- [`src/diagnostics/IssueAdapters.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp#L115)

<a id="related-diagnostics"></a>

## Related documentation

- [P0000](/docs/diagnostics/P0000/)
- [P1002](/docs/diagnostics/P1002/)
