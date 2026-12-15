# L2001 — Duplicate symbol

`linker.duplicate_symbol` is a linker diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The linker found multiple definitions of a symbol in the linked inputs. Inspect object and library membership as well as definitions in headers; generated objects can participate in the same failure.

## Required evidence

Linker reports multiple definitions. Supported evidence sources: linker. Permitted severities: error.

## Common cause

The same externally linked definition appears more than once.

## Example

```cpp
// a.cpp: int duplicate = 1; int main() {}
// b.cpp: int duplicate = 2;
```

## What to check

Keep one definition; other translation units can use `extern int duplicate;`. Inline variables can be appropriate for intentional header definitions in C++17 and later.

## Related diagnostics

[L1001](/docs/diagnostics/L1001/), [L0000](/docs/diagnostics/L0000/)

## Limits of this classification

Compiler/linker text recognition is backend- and wording-dependent. The supported captured forms are principally GCC/Clang and recognized GNU/Clang linker forms; a successful MSVC runtime test is not proof of a complete MSVC diagnostic grammar. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: may involve generated objects. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Source at the documented revision

[Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L52). [Classification or emission: `src/ErrorHandler.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L542). [Classification or emission: `src/errors/build/CMakeBuildErrors.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/build/CMakeBuildErrors.cpp#L1616).
