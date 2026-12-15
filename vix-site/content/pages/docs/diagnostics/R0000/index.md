# R0000 — Runtime diagnostic

`runtime.unrecognized` is a runtime diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The child process or corroborated runtime instrumentation reported a failure that Vix could not classify more specifically. The process status, stderr, and any corroborated sanitizer evidence remain available; an exit code alone does not identify a memory or concurrency defect.

## Required evidence

Observed failure without a supported narrower predicate. Supported evidence sources: process|corroborated sanitizer report. Permitted severities: error|warning|note.

## Common cause

Use the original message, retained domain issue code and backend evidence to determine the cause; the code alone cannot identify it.

## Example

```text
A Vix.cpp-owned execution failure with no more precise supported identity. A normal nonzero application exit is not sufficient.
```

This is a representative input or fixture, not a transcript of a successful external operation.

## What to check

There is no universal correction. Address the observed issue after reviewing its evidence. Do not change source or configuration based only on this fallback code.

## Related diagnostics

[R1004](/docs/diagnostics/R1004/), [R2001](/docs/diagnostics/R2001/), [R3001](/docs/diagnostics/R3001/)

## Limits of this classification

Corroborated sanitizer attribution is implemented for supported POSIX report destinations. Windows sanitizer report attribution remains unsupported: preserve raw backend output. Same-privilege child code can forge artifacts; operational provenance is not authentication. Missing reports, runtime initialization failure or sanitizer-shaped stdout/stderr do not justify a specialized runtime identity. Source columns are shown only when reported. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not establish a specific cause. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Source at the documented revision

[Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L35). [Classification or emission: `src/CLI.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/CLI.cpp#L493). [Classification or emission: `src/commands/TestsCommand.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/TestsCommand.cpp#L257). [Classification or emission: `src/commands/run/RunProcess.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/run/RunProcess.cpp#L194). [Classification or emission: `src/diagnostics/SanitizerDiagnostic.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L63). [Classification or emission: `src/errors/RawLogDetectors.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/RawLogDetectors.cpp#L716). [Classification or emission: `src/errors/runtime/RuntimeRuleUtils.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/runtime/RuntimeRuleUtils.cpp#L527).
