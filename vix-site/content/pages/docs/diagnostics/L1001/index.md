# L1001 — Unresolved symbol

`linker.unresolved_symbol` is a linker diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The linker could not resolve a referenced symbol from the objects and libraries supplied for the link. The message identifies the unresolved reference; it does not prove which library or definition was intended to provide it.

## Required evidence

Linker reports undefined reference or symbol. Supported evidence sources: linker. Permitted severities: error.

## Common cause

A required definition or linked object/library is absent, or declarations and definitions differ.

## Example

```cpp
int missing();
int main() { return missing(); }
```

## What to check

Provide the matching definition: `int missing() { return 0; }`. Link the object/library containing the intended implementation.

## Related diagnostics

[L2001](/docs/diagnostics/L2001/), [L0000](/docs/diagnostics/L0000/)

## Limits of this classification

Compiler/linker text recognition is backend- and wording-dependent. The supported captured forms are principally GCC/Clang and recognized GNU/Clang linker forms; a successful MSVC runtime test is not proof of a complete MSVC diagnostic grammar. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not prove which library is missing. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Verified Toolchain execution

Using the published Linux x86-64 Vix 3.0.0 archive in an isolated fixture, `vix run case.cpp --diagnostics=off` exited with status 1. The diagnostic portion of stderr was:

```text
error[L1001]: case.cpp:(.text+0x9): undefined reference to `unresolved_example()'
```

The activity timer, when present, is omitted from this excerpt; it does not change the diagnostic evidence.

## Source at the documented revision

[Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L34). [Classification or emission: `src/ErrorHandler.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L542). [Classification or emission: `src/errors/RawLogDetectors.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/RawLogDetectors.cpp#L441). [Classification or emission: `src/errors/build/CMakeBuildErrors.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/build/CMakeBuildErrors.cpp#L1348).
