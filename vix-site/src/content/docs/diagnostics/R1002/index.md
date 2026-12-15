# R1002: Heap buffer overflow

`runtime.heap_buffer_overflow` is a runtime diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

AddressSanitizer reported an access beyond a heap allocation with corroborating report evidence. The report describes the accessed address and allocation boundary, but it does not know the intended logical size of the data structure.

## Required evidence

Corroborated heap-buffer-overflow report. Supported evidence sources: AddressSanitizer. Permitted severities: error.

## Common cause

An index, pointer increment, or size calculation crossed an allocation boundary.

## Example

```cpp
int main()
{
    int *values = new int[1];
    values[1] = 2;
    delete[] values;
}
```

With the installed `vix 3.0.0-dev.127227c` CLI on Linux x86-64, `vix run R1002.cpp --asan` returned status 134 and printed:

```console
Compiling R1002 0.11s
error[R1002]: heap buffer overflow
  --> R1002.cpp:4
```

Compilation times and sanitizer report locations can vary across toolchains and runs. A sanitizer result is evidence for this execution, not a proof that every defect will be detected.

## What to check

Use an in-bounds index: `int* values = new int[1]; values[0] = 2; delete[] values;`. Prefer a container whose size can be checked at the call site.

## Limits of this classification

The identity does not determine the intended allocation size or prove that every out-of-bounds access is detectable.

The catalog also records: does not identify intended bounds. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L65)
- [`src/diagnostics/SanitizerDiagnostic.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L93)

<a id="related-diagnostics"></a>

## Related documentation

- [R0000](/docs/diagnostics/R0000/)
- [R1004](/docs/diagnostics/R1004/)
