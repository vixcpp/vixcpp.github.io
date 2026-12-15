# R1004: Use of freed heap memory

`runtime.address_use_after_free` is a runtime diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

AddressSanitizer reported a heap access after the allocation had been freed, with corroborating report evidence. Review ownership, references retained across frees, and the reported allocation/free stacks; a same-privilege child remains capable of forging report artifacts.

## Required evidence

Corroborated heap-use-after-free report. Supported evidence sources: AddressSanitizer. Permitted severities: error.

## Common cause

Access to storage after its heap lifetime ends.

## Example

```cpp
int main()
{
    int *value = new int(42);
    delete value;
    return *value;
}
```

With the installed `vix 3.0.0-dev.127227c` CLI on Linux x86-64, `vix run R1004.cpp --asan` returned status 134 and printed:

```console
Compiling R1004 0.12s
error[R1004]: use of freed heap memory
  --> R1004.cpp:5
  = related (deallocation)
  --> R1004.cpp:4
  = related (allocation)
  --> R1004.cpp:3
  = help: check dangling pointers and ownership
  = help: prefer smart pointers and avoid storing raw pointers/views into freed storage
```

Compilation times and sanitizer report locations can vary across toolchains and runs. A sanitizer result is evidence for this execution, not a proof that every defect will be detected.

## What to check

Read the value while the object is alive, retain the result, and only then delete the object. Review ownership beyond this minimal example.

## Limits of this classification

Corroborated sanitizer attribution is implemented for supported POSIX report destinations. Windows sanitizer report attribution remains unsupported: preserve raw backend output. Same-privilege child code can forge artifacts; operational provenance is not authentication. Missing reports, runtime initialization failure or sanitizer-shaped stdout/stderr do not justify a specialized runtime identity. Source columns are shown only when reported. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: same-privilege child may forge report artifacts. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L53)
- [`src/diagnostics/SanitizerDiagnostic.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L70)

<a id="related-diagnostics"></a>

## Related documentation

- [R0000](/docs/diagnostics/R0000/)
