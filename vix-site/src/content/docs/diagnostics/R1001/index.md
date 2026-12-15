# R1001: Null pointer access

`runtime.null_pointer_access` is a runtime diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

UndefinedBehaviorSanitizer reported a load, store, or member access through a null pointer with corroborating report evidence. A bare segmentation fault is insufficient because many unrelated faults can end with the same signal.

## Required evidence

Corroborated load/store/member access through null. Supported evidence sources: UndefinedBehaviorSanitizer. Permitted severities: error.

## Common cause

A pointer that can be null was used without establishing that it points to a live object.

## Example

```cpp
int main()
{
    int *value = nullptr;
    return *value;
}
```

With the installed `vix 3.0.0-dev.127227c` CLI on Linux x86-64, `vix run R1001.cpp --ubsan` returned status 1 and printed:

```console
Compiling R1001 0.10s
error[R1001]: null pointer access
  --> R1001.cpp:4:13
```

Compilation times and sanitizer report locations can vary across toolchains and runs. A sanitizer result is evidence for this execution, not a proof that every defect will be detected.

## What to check

Establish a valid object before access: `int value = 1; int* pointer = &value; return *pointer;`. If null is a valid input, check it explicitly and handle that case.

## Limits of this classification

Combined ASan+UBSan may emit genuine raw UBSan stderr without a private report. Vix.cpp retains that evidence without assigning R1001. A segmentation fault alone does not prove null access.

The catalog also records: SIGSEGV alone is insufficient. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L64)
- [`src/diagnostics/SanitizerDiagnostic.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L87)

<a id="related-diagnostics"></a>

## Related documentation

- [R0000](/docs/diagnostics/R0000/)
- [R4002](/docs/diagnostics/R4002/)
