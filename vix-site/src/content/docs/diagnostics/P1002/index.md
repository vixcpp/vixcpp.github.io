# P1002: Offline package content unavailable

`package.offline_content_missing` is a package diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The lock identifies package content that is not present in the verified local content store for offline use. The lock is not thereby invalid. Online acquisition can populate the content if the source remains available and authenticated lifecycle policy permits it.

## Required evidence

Locked content unavailable offline. Supported evidence sources: Vix.cpp content store. Permitted severities: error.

## Common cause

Required immutable package content is absent from the local content store during offline use.

## Example

For a project with a valid current `vix.lock`, an offline installation can report `P1002` when the exact locked package content is absent from the local verified content store. The lock still identifies the intended content. Acquire it through an authorized connected workflow, then repeat the offline installation. The code does not say that a different version should be selected.

## What to check

Provision the verified package content using an authorized connected workflow, then retry offline. Do not bypass integrity checks.

## Limits of this classification

The code applies only where the existing adapter establishes its category/identity. Other routes can preserve a category fallback and the original structured issue. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not prove lock invalid. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L62)
- [`src/diagnostics/IssueAdapters.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp#L117)

<a id="related-diagnostics"></a>

## Related documentation

- [P0000](/docs/diagnostics/P0000/)
- [P1001](/docs/diagnostics/P1001/)
