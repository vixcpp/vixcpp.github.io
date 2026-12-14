# B0000 — Build diagnostic

`build.unrecognized` is a build diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

Build diagnostic. The instance message and retained evidence provide the specific details.

## Required evidence

Build failure without a supported narrower predicate. Supported evidence sources: Vix.cpp|CMake|Ninja. Permitted severities: error|warning|note.

## Common cause

Examples include an unknown Ninja target, CMake cache mismatch, missing build tool, failed compiler configuration test, unsupported C++ standard, dependency resolution/configuration failure and unrecognized build-backend errors. These do not all mean source compilation failed.

## Example

```text
CMake Error: backend-specific configuration failure
```

This is a representative input or fixture, not a transcript of a successful external operation.

## What to check

There is no universal correction. Address the observed issue after reviewing its evidence. Do not change source or configuration based only on this fallback code.

## Related diagnostics

[B1001](/docs/diagnostics/B1001/)

## Limits of this classification

The code applies only where the existing adapter establishes its category/identity. Other routes can preserve a category fallback and the original structured issue. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: may wrap a more specific nested failure. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.
