# T1001: Compiler unavailable

`toolchain.compiler_missing` is a toolchain diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

Compiler discovery could not find or invoke a compatible compiler for the selected workflow. This occurs before C++ source diagnostics can be produced; inspect the selected executable, PATH, target requirements, and platform prerequisites.

## Required evidence

Compiler discovery reports missing executable. Supported evidence sources: Vix.cpp|CMake. Permitted severities: error.

## Common cause

The compiler path or environment is incorrect, or the compiler is not installed.

## Example

An external CMake configuration can report that no C++ compiler was found. When the CLI receives that specific evidence through its CMake compatibility route, it may classify the finding as `T1001`. A failed direct-source compile with an invalid `CXX` setting does not necessarily use this identity; inspect its actual reported code and message. The code does not describe a C++ source error.

## What to check

Install/select the intended supported compiler and correct the build environment. Do not silently substitute a different compiler or disable requested instrumentation.

## Limits of this classification

The code applies only where the existing adapter establishes its category/identity. Other routes can preserve a category fallback and the original structured issue. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not establish C++ source failure. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L59)
- [`src/errors/build/CMakeBuildErrors.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/build/CMakeBuildErrors.cpp#L1549)

<a id="related-diagnostics"></a>

## Related documentation

- [T0000](/docs/diagnostics/T0000/)
- [B0000](/docs/diagnostics/B0000/)
