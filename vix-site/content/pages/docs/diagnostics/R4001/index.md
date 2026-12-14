# R4001 — Program aborted

`runtime.program_aborted` is a runtime diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

Program aborted. The instance message and retained evidence provide the specific details.

## Required evidence

Child terminated by SIGABRT. Supported evidence sources: process wait status. Permitted severities: error.

## Common cause

The application or a runtime library may have called `abort`, failed an assertion, or terminated for another reason that raised SIGABRT. This identity does not name the underlying cause.

## Example

```cpp
#include <cstdlib>
int main() { std::abort(); }
```

## What to check

Inspect retained application stderr and any corroborated sanitizer report. Correct the actual condition that led to termination; there is no universal source edit.

## Related diagnostics

[R0000](/docs/diagnostics/R0000/), [R4002](/docs/diagnostics/R4002/)

## Limits of this classification

SIGABRT alone does not establish memory corruption or an uncaught exception. A sanitizer may have more specific evidence; retain both provenance and exit status.

The catalog also records: signal alone does not prove memory corruption. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.
