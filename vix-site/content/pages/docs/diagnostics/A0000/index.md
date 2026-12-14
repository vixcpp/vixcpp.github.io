# A0000 — CLI argument diagnostic

`arguments.unrecognized` is a arguments diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

CLI argument diagnostic. The instance message and retained evidence provide the specific details.

## Required evidence

Argument issue without a supported narrower predicate. Supported evidence sources: Vix.cpp argument parser. Permitted severities: error|warning|note.

## Common cause

Examples include an unknown command, unsupported option, missing required argument or conflicting arguments. The original parser issue and command context determine the cause.

## Example

```text
vix not-a-command
```

This is a representative input or fixture, not a transcript of a successful external operation.

## What to check

There is no universal correction. Address the observed issue after reviewing its evidence. Do not change source or configuration based only on this fallback code.

## Related diagnostics

No separate precise argument code is proposed. Domain-specific failures retain their own category.

## Limits of this classification

The code applies only where the existing adapter establishes its category/identity. Other routes can preserve a category fallback and the original structured issue. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not imply a build failure. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.
