# B0000 — Build diagnostic

`build.unrecognized` is a build diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

A build operation failed, but the available evidence does not satisfy a narrower build identity. Read the attached backend output and nested notes before changing source or project configuration; this code alone cannot distinguish planning, compilation orchestration, and external build-system failure.

## Required evidence

Build failure without a supported narrower predicate. Supported evidence sources: Vix.cpp|CMake|Ninja. Permitted severities: error|warning|note.

## Common cause

Examples include an unknown Ninja target, CMake cache mismatch, missing build tool, failed compiler configuration test, unsupported C++ standard, dependency resolution/configuration failure and unrecognized build-backend errors. These do not all mean source compilation failed.

## Example

```text
CMake Error: backend-specific configuration failure
```

This is a representative input or fixture, not a transcript of a successful external operation.

## What to check

There is no universal correction. Address the observed issue after reviewing its evidence. Do not change source or configuration based only on this fallback code.

## Related diagnostics

[B1001](/docs/diagnostics/B1001/)

## Limits of this classification

The code applies only where the existing adapter establishes its category/identity. Other routes can preserve a category fallback and the original structured issue. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: may wrap a more specific nested failure. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Verified Toolchain execution

With an unterminated `[project` table header in an isolated `vix.toml`, the published Linux x86-64 Vix 3.0.0 `vix build` exited with status 2 and wrote:

```text
error[B0000]: Native build failed
  = note: Error while parsing table header: expected ']', saw '\n'
```

`vix install --offline` on the same file instead reported [M1001](/docs/diagnostics/M1001/). This illustrates why the retained note matters: the outer build code alone does not identify a compiler or source-code failure.

## Source at the documented revision

[Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L36). [Classification or emission: `src/ErrorHandler.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L596). [Classification or emission: `src/build/BuildStyle.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/build/BuildStyle.cpp#L499). [Classification or emission: `src/diagnostics/IssueAdapters.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp#L19). [Classification or emission: `src/errors/build/CMakeBuildErrors.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/build/CMakeBuildErrors.cpp#L1650).
