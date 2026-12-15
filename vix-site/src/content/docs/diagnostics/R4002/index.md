# R4002: Segmentation fault

`runtime.segmentation_fault` is a runtime diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The child process ended with `SIGSEGV` without corroboration for a narrower cause. This signal identifies how the process terminated, not which pointer, bounds error, or mapping fault caused it.

## Required evidence

Child terminated by SIGSEGV without confirmed cause. Supported evidence sources: process wait status. Permitted severities: error.

## Common cause

An invalid memory access is common, but this code does not identify which operation or object caused the signal.

## Example

```cpp
int main()
{
    volatile int *value = nullptr;
    return *value;
}
```

With the installed `vix 3.0.0-dev.127227c` CLI on Linux x86-64, `vix run R4002.cpp --diagnostics=off` returned status 139 and printed:

```console
Compiling R4002 0.06s
error[R4002]: program terminated by signal 11
```

Compilation times and sanitizer report locations can vary across toolchains and runs. A sanitizer result is evidence for this execution, not a proof that every defect will be detected.

## What to check

Inspect a core dump or corroborated sanitizer evidence and correct the demonstrated access. Do not apply a null-pointer fix solely from this code.

## Limits of this classification

SIGSEGV alone does not prove a null-pointer dereference. It provides no trustworthy source location by itself.

The catalog also records: signal alone does not prove null access. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L67)
- [`src/errors/RawLogDetectors.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/RawLogDetectors.cpp#L774)

<a id="related-diagnostics"></a>

## Related documentation

- [R0000](/docs/diagnostics/R0000/)
- [R1001](/docs/diagnostics/R1001/)
