# G0000: Acquisition diagnostic

`registry.unrecognized` is a registry diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

Acquisition or Registry processing failed without enough evidence for a narrower acquisition identity. Retained notes can distinguish Git transport, HTTPS transport, authentication, metadata verification, and local acquisition state; this code does not by itself implicate Git.

## Required evidence

Acquisition or Registry issue without a supported narrower predicate. Supported evidence sources: Vix.cpp acquisition|Registry. Permitted severities: error|warning|note.

## Common cause

Use the original message, retained domain issue code and backend evidence to determine the cause; the code alone cannot identify it.

## Example

If an acquisition operation cannot load its active Registry runtime configuration, the current CLI reports `G0000` with an explanatory message. The code by itself does not establish whether the cause is an unavailable endpoint, rejected metadata, or invalid local configuration. Read the retained message and notes before changing the package requirement.

## What to check

There is no universal correction. Address the observed issue after reviewing its evidence. Do not change source or configuration based only on this fallback code.

## Limits of this classification

The code applies only where the existing adapter establishes its category/identity. Other routes can preserve a category fallback and the original structured issue. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not imply a Git failure. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L40)
- [`src/project/native/NativePackageInstallCommand.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativePackageInstallCommand.cpp#L169)

<a id="related-diagnostics"></a>

## Related documentation

- [G1001](/docs/diagnostics/G1001/)
