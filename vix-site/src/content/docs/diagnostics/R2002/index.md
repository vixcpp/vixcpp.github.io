# R2002: Division by zero

`runtime.division_by_zero` is a runtime diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

UndefinedBehaviorSanitizer reported division by zero with corroborating evidence. Check the denominator and its input path; SIGFPE on its own cannot prove division by zero.

## Required evidence

Corroborated division by zero report. Supported evidence sources: UndefinedBehaviorSanitizer. Permitted severities: error.

## Common cause

The denominator was not checked on the executed path.

## Example

```cpp
int main()
{
    volatile int zero = 0;
    return 1 / zero;
}
```

With the installed `vix 3.0.0-dev.127227c` CLI on Linux x86-64, `vix run R2002.cpp --ubsan` returned status 1 and printed:

```console
Compiling R2002 0.09s
error[R2002]: division by zero
  --> R2002.cpp:4:14
```

Compilation times and sanitizer report locations can vary across toolchains and runs. A sanitizer result is evidence for this execution, not a proof that every defect will be detected.

## What to check

Check the denominator before division. Choose error handling appropriate for the application rather than silently returning zero.

## Limits of this classification

SIGFPE can have other causes. Combined ASan+UBSan may leave only raw UBSan evidence; Vix.cpp does not assign this identity without a corroborated report.

The catalog also records: SIGFPE alone is insufficient. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L68)
- [`src/diagnostics/SanitizerDiagnostic.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L99)

<a id="related-diagnostics"></a>

## Related documentation

- [R0000](/docs/diagnostics/R0000/)
- [R2001](/docs/diagnostics/R2001/)
