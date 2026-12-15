# C2001 — Compiler syntax error

`compiler.syntax` is a compiler diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

Compiler syntax error. The instance message and retained evidence provide the specific details.

## Required evidence

Compiler reports a supported syntax form. Supported evidence sources: GCC|Clang. Permitted severities: error.

## Common cause

An incomplete expression or missing statement separator.

## Example

```cpp
int main() { int value = ; }
```

## What to check

For this example: `int main() { int value = 0; return value; }`.

## Related diagnostics

[C0000](/docs/diagnostics/C0000/), [C2002](/docs/diagnostics/C2002/)

## Limits of this classification

Compiler/linker text recognition is backend- and wording-dependent. The supported captured forms are principally GCC/Clang and recognized GNU/Clang linker forms; a successful MSVC runtime test is not proof of a complete MSVC diagnostic grammar. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: a following syntax error may cascade. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Source at the documented revision

[Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L43). [Classification or emission: `src/ErrorHandler.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L249).
