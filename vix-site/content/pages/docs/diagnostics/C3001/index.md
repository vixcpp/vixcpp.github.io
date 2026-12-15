# C3001 — No matching overload

`compiler.no_matching_overload` is a compiler diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

No available overload matches the call as written. Candidate notes can show why each overload was rejected. When substitution failure is explicitly established, a more specific template diagnostic may apply; a no-match message alone is not proof of that cause.

## Required evidence

Compiler reports no matching call. Supported evidence sources: GCC|Clang. Permitted severities: error.

## Common cause

No viable overload for the supplied argument types or count.

## Example

```cpp
template<class T> void take(T) {}
int main() { take(); }
```

## What to check

For this example: `template<class T> void take(T) {} int main() { take(1); }`.

## Related diagnostics

[C2002](/docs/diagnostics/C2002/), [C0000](/docs/diagnostics/C0000/)

## Limits of this classification

Compiler/linker text recognition is backend- and wording-dependent. The supported captured forms are principally GCC/Clang and recognized GNU/Clang linker forms; a successful MSVC runtime test is not proof of a complete MSVC diagnostic grammar. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: may arise from templates or constraints. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Verified Toolchain execution

The verified fixture declared `f(A)` and `f(B)` and called `f(42)`:

```cpp
struct A {};
struct B {};
int f(A);
int f(B);
int main() { return f(42); }
```

Using the published Linux x86-64 Vix 3.0.0 archive in an isolated fixture, `vix run case.cpp` exited with status 1. The diagnostic portion of stderr was:

```text
error[C3001]: no matching function for call to ‘f(int)’
  --> case.cpp:5:22
  |
5 | int main() { return f(42); }
  |                      ^~~~
  = note: candidate: ‘int f(A)’
  --> case.cpp:3:5
  = note: no known conversion for argument 1 from ‘int’ to ‘A’
  --> case.cpp:3:7
  = note: candidate: ‘int f(B)’
  --> case.cpp:4:5
  = note: no known conversion for argument 1 from ‘int’ to ‘B’
  --> case.cpp:4:7
  = help: Compare the call arguments with the reported candidates.
```

The activity timer, when present, is omitted from this excerpt; it does not change the diagnostic evidence.

## Source at the documented revision

[Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L45). [Classification or emission: `src/ErrorHandler.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L228).
