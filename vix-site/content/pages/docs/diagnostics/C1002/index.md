# C1002 — Undeclared name

`compiler.undeclared_name` is a compiler diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

Undeclared name. The instance message and retained evidence provide the specific details.

## Required evidence

Compiler reports an identifier not declared in scope. Supported evidence sources: GCC|Clang. Permitted severities: error.

## Common cause

A declaration is absent, misspelled or outside scope.

## Example

```cpp
int main() { return missing_value; }
```

## What to check

For this example: `int main() { int value = 0; return value; }`.

## Related diagnostics

[C1001](/docs/diagnostics/C1001/), [C0000](/docs/diagnostics/C0000/)

## Limits of this classification

Compiler/linker text recognition is backend- and wording-dependent. The supported captured forms are principally GCC/Clang and recognized GNU/Clang linker forms; a successful MSVC runtime test is not proof of a complete MSVC diagnostic grammar. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not prove which header is required. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.
