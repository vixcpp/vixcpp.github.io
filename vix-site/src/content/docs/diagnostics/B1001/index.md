# B1001: Missing CMakeLists.txt

`build.missing_cmake_lists` is a build diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The selected CMake route could not configure because its source directory has no `CMakeLists.txt`. This classification concerns an external or compatibility CMake path. A native Vix project is described by `vix.toml`, so creating an unrelated CMake file is not the general remedy.

## Required evidence

CMake project configuration reports absent CMakeLists.txt. Supported evidence sources: CMake. Permitted severities: error.

## Common cause

The requested external CMake project root is wrong or incomplete.

## Example

```text
CMake Error: The source directory "/example/project" does not appear to contain CMakeLists.txt.
```

This illustrates the CMake evidence required for the classification. The path is illustrative, not output from a live project.

## What to check

Select the directory containing the intended CMakeLists.txt or restore the project file. Native Vix.cpp projects use their own manifest and backend orchestration.

## Limits of this classification

The code applies only where the existing adapter establishes its category/identity. Other routes can preserve a category fallback and the original structured issue. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: applies to external or compatibility CMake routes. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog.hpp, line 58](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L58) declares the CMake-specific identity.
- [`src/errors/build/CMakeBuildErrors.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/build/CMakeBuildErrors.cpp#L1545)

<a id="related-diagnostics"></a>

## Related documentation

- [B0000](/docs/diagnostics/B0000/)
- [M1002](/docs/diagnostics/M1002/)
