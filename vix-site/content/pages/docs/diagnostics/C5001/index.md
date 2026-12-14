# C5001 — Unused definition warning

`compiler.unused_warning` is a compiler diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

Unused definition warning. The instance message and retained evidence provide the specific details.

## Required evidence

Compiler reports a definition not used. Supported evidence sources: GCC|Clang. Permitted severities: warning.

## Common cause

An unused definition reported by the compiler.

## Example

```cpp
static void unused_function() {}
int main() {}
```

## What to check

Remove the unused definition if unnecessary, or call it when that is the intended behavior. Do not disable warnings merely to hide it.

## Related diagnostics

[C0000](/docs/diagnostics/C0000/)

## Limits of this classification

Compiler/linker text recognition is backend- and wording-dependent. The supported captured forms are principally GCC/Clang and recognized GNU/Clang linker forms; a successful MSVC runtime test is not proof of a complete MSVC diagnostic grammar. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: warning policy is compiler-dependent. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.
