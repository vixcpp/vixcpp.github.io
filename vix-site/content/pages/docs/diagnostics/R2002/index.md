# R2002 — Division by zero

`runtime.division_by_zero` is a runtime diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

UndefinedBehaviorSanitizer reported division by zero with corroborating evidence. Check the denominator and its input path; SIGFPE on its own cannot prove division by zero.

## Required evidence

Corroborated division by zero report. Supported evidence sources: UndefinedBehaviorSanitizer. Permitted severities: error.

## Common cause

The denominator was not checked on the executed path.

## Example

```cpp
int main() { volatile int zero = 0; return 1 / zero; }
```

## What to check

Check the denominator before division: `int divide(int n, int d) { if (d == 0) return 0; return n / d; }`. Choose error handling appropriate for the application rather than silently returning zero.

## Related diagnostics

[R0000](/docs/diagnostics/R0000/), [R2001](/docs/diagnostics/R2001/)

## Limits of this classification

SIGFPE can have other causes. Combined ASan+UBSan may leave only raw UBSan evidence; Vix.cpp does not assign this identity without a corroborated report.

The catalog also records: SIGFPE alone is insufficient. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Source at the documented revision

[Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L68). [Classification or emission: `src/diagnostics/SanitizerDiagnostic.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L99).
