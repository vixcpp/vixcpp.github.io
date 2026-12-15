# R2001: Signed integer overflow

`runtime.undefined_signed_overflow` is a runtime diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

UndefinedBehaviorSanitizer reported signed integer arithmetic outside the representable range. Check operands and bounds at the reported operation. A plain process failure or an unrelated arithmetic warning is not sufficient for this identity.

## Required evidence

Corroborated signed integer overflow report. Supported evidence sources: UndefinedBehaviorSanitizer. Permitted severities: error.

## Common cause

Signed arithmetic exceeds the representable range.

## Example

```cpp
#include <climits>

int main()
{
    volatile int n = INT_MAX;
    return n + 1;
}
```

With the installed `vix 3.0.0-dev.127227c` CLI on Linux x86-64, `vix run R2001.cpp --ubsan` returned status 1 and printed:

```console
Compiling R2001 0.10s
error[R2001]: signed integer overflow
  --> R2001.cpp:6:16
  = note: signed overflow is undefined behavior
  = help: use wider integer types or check bounds before arithmetic
```

Compilation times and sanitizer report locations can vary across toolchains and runs. A sanitizer result is evidence for this execution, not a proof that every defect will be detected.

## What to check

Check bounds before arithmetic, or choose a wider representation that is sufficient for the application. For this example, reject `n == INT_MAX` before adding one.

## Limits of this classification

Corroborated sanitizer attribution is implemented for supported POSIX report destinations. Windows sanitizer report attribution remains unsupported: preserve raw backend output. Same-privilege child code can forge artifacts; operational provenance is not authentication. Missing reports, runtime initialization failure or sanitizer-shaped stdout/stderr do not justify a specialized runtime identity. Source columns are shown only when reported. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: combined-mode report transport may be absent. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L54)
- [`src/diagnostics/SanitizerDiagnostic.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L77)

<a id="related-diagnostics"></a>

## Related documentation

- [R0000](/docs/diagnostics/R0000/)
