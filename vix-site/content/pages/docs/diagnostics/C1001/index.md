# C1001 — Header not found

`compiler.missing_header` is a compiler diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The compiler could not open a header named by an include directive. The missing path may reflect a misspelling, an absent dependency, an incorrect include directory, or a toolchain configuration problem; the diagnostic does not determine which of those is true.

## Required evidence

Compiler reports a missing included header. Supported evidence sources: GCC|Clang. Permitted severities: error.

## Common cause

An include cannot be resolved in the configured search paths.

## Example

```cpp
#include "vix_missing_example.hpp"
int main() {}
```

## What to check

Provide the intended header and include directory, or remove the erroneous include. Do not create an unrelated empty header to conceal the error.

## Related diagnostics

[C0000](/docs/diagnostics/C0000/), [B0000](/docs/diagnostics/B0000/)

## Limits of this classification

Compiler/linker text recognition is backend- and wording-dependent. The supported captured forms are principally GCC/Clang and recognized GNU/Clang linker forms; a successful MSVC runtime test is not proof of a complete MSVC diagnostic grammar. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: a missing file is not necessarily a missing dependency. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Verified Toolchain execution

Using the published Linux x86-64 Vix 3.0.0 archive in an isolated fixture, `vix run case.cpp` exited with status 1. The diagnostic portion of stderr was:

```text
error[C1001]: not_a_real_vix_header_123.hpp: No such file or directory
  --> case.cpp:1:10
  |
1 | #include <not_a_real_vix_header_123.hpp>
  |          ^~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
  = help: Check the reported header path and configured include directories.
```

The activity timer, when present, is omitted from this excerpt; it does not change the diagnostic evidence.

## Source at the documented revision

[Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L32). [Classification or emission: `src/ErrorHandler.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L195). [Classification or emission: `src/errors/build/CMakeBuildErrors.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/build/CMakeBuildErrors.cpp#L1604).
