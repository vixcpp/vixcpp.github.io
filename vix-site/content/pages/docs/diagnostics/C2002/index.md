# C2002 — Type mismatch

`compiler.type_mismatch` is a compiler diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The compiler reported incompatible source and destination types or an invalid conversion. The reported type names and related notes establish the mismatch; Vix does not infer whether the programmer intended to change the value, the declaration, or the selected overload.

## Required evidence

Compiler reports invalid conversion or incompatible types. Supported evidence sources: GCC|Clang. Permitted severities: error.

## Common cause

A value does not meet the destination type requirements.

## Example

```cpp
int main() { int value = "text"; return value; }
```

## What to check

Choose the intended type: `int main() { const char* value = "text"; return value[0] == 0; }`. A cast is not a universal fix.

## Related diagnostics

[C3001](/docs/diagnostics/C3001/), [C0000](/docs/diagnostics/C0000/)

## Limits of this classification

Compiler/linker text recognition is backend- and wording-dependent. The supported captured forms are principally GCC/Clang and recognized GNU/Clang linker forms; a successful MSVC runtime test is not proof of a complete MSVC diagnostic grammar. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not infer programmer intent. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Verified Toolchain execution

Using the published Linux x86-64 Vix 3.0.0 archive in an isolated fixture, `vix run case.cpp` exited with status 1. The diagnostic portion of stderr was:

```text
error[C2002]: invalid conversion from ‘const char*’ to ‘int’ [-fpermissive]
  --> case.cpp:1:26
  |
1 | int main() { int value = "hello"; return value; }
  |                          ^~~~~~~
  = help: Review the source and destination types reported by the compiler.
```

The activity timer, when present, is omitted from this excerpt; it does not change the diagnostic evidence.

## Source at the documented revision

[Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L44). [Classification or emission: `src/ErrorHandler.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L232).
