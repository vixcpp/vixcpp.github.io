# R4002 — Segmentation fault

`runtime.segmentation_fault` is a runtime diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The child process ended with `SIGSEGV` without corroboration for a narrower cause. This signal identifies how the process terminated, not which pointer, bounds error, or mapping fault caused it.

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

## Verified Toolchain execution

Using the published Linux x86-64 Vix 3.0.0 archive in an isolated fixture, `vix run case.cpp --diagnostics=off` exited with status 139. The diagnostic portion of stderr was:

```text
error[R4002]: program terminated by signal 11
```

The activity timer, when present, is omitted from this excerpt; it does not change the diagnostic evidence.

## Source at the documented revision

[Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L67). [Classification or emission: `src/errors/RawLogDetectors.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/RawLogDetectors.cpp#L774).
