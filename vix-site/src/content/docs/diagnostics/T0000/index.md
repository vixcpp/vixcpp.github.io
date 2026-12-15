# T0000: Toolchain diagnostic

`toolchain.unrecognized` is a toolchain diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

A Toolchain operation failed without enough evidence for a narrower Toolchain identity. The retained message may concern SDK discovery, distribution state, or an unsupported managed operation; it does not necessarily mean the C++ compiler is absent.

## Required evidence

Toolchain issue without a supported narrower predicate. Supported evidence sources: Vix.cpp tool discovery. Permitted severities: error|warning|note.

## Common cause

Use the original message, retained domain issue code and backend evidence to determine the cause; the code alone cannot identify it.

## Example

If SDK discovery fails during a Toolchain operation and no narrower identity is established, the CLI can report `T0000` with the specific discovery message. Check that message and the selected distribution before assuming the C++ compiler is missing. A generic Toolchain failure cannot identify one universal repair.

## What to check

There is no universal correction. Address the observed issue after reviewing its evidence. Do not change source or configuration based only on this fallback code.

## Limits of this classification

The code applies only where the existing adapter establishes its category/identity. Other routes can preserve a category fallback and the original structured issue. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not identify a missing executable. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L41)

<a id="related-diagnostics"></a>

## Related documentation

- [T1001](/docs/diagnostics/T1001/)
