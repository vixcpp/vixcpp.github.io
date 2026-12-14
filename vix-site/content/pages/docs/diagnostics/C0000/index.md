# C0000 — Compiler diagnostic

`compiler.unrecognized` is a compiler diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

Compiler diagnostic. The instance message and retained evidence provide the specific details.

## Required evidence

Compiler finding without a supported narrower predicate. Supported evidence sources: GCC|Clang. Permitted severities: error|warning|note.

## Common cause

Use the original message, retained domain issue code and backend evidence to determine the cause; the code alone cannot identify it.

## Example

```text
a.cpp:1:1: error: backend-specific constraint
```

This is a representative input or fixture, not a transcript of a successful external operation.

## What to check

There is no universal correction. Address the observed issue after reviewing its evidence. Do not change source or configuration based only on this fallback code.

## Related diagnostics

[C1001](/docs/diagnostics/C1001/), [C2001](/docs/diagnostics/C2001/), [C2002](/docs/diagnostics/C2002/), [C3001](/docs/diagnostics/C3001/), [C5001](/docs/diagnostics/C5001/), [C1002](/docs/diagnostics/C1002/)

## Limits of this classification

Compiler/linker text recognition is backend- and wording-dependent. The supported captured forms are principally GCC/Clang and recognized GNU/Clang linker forms; a successful MSVC runtime test is not proof of a complete MSVC diagnostic grammar. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not identify a C++ cause. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.
