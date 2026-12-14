# R4002 — Segmentation fault

`runtime.segmentation_fault` is a runtime diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

Segmentation fault. The instance message and retained evidence provide the specific details.

## Required evidence

Child terminated by SIGSEGV without confirmed cause. Supported evidence sources: process wait status. Permitted severities: error.

## Common cause

An invalid memory access is common, but this code does not identify which operation or object caused the signal.

## Example

```cpp
int main() { volatile int* value = nullptr; return *value; }
```

## What to check

Inspect a core dump or corroborated sanitizer evidence and correct the demonstrated access. Do not apply a null-pointer fix solely from this code.

## Related diagnostics

[R0000](/docs/diagnostics/R0000/), [R1001](/docs/diagnostics/R1001/)

## Limits of this classification

SIGSEGV alone does not prove a null-pointer dereference. It provides no trustworthy source location by itself.

The catalog also records: signal alone does not prove null access. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.
