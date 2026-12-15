# R4001 — Program aborted

`runtime.program_aborted` is a runtime diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The child process ended with `SIGABRT`. An explicit `abort()`, failed assertion, runtime library, or other cause may produce that signal; inspect retained stderr and runtime evidence before attributing it to memory corruption.

## Required evidence

Child terminated by SIGABRT. Supported evidence sources: process wait status. Permitted severities: error.

## Common cause

The application or a runtime library may have called `abort`, failed an assertion, or terminated for another reason that raised SIGABRT. This identity does not name the underlying cause.

## Example

```cpp
#include <cstdlib>

int main()
{
    std::abort();
}
```

## What to check

Inspect retained application stderr and any corroborated sanitizer report. Correct the actual condition that led to termination; there is no universal source edit.

## Limits of this classification

SIGABRT alone does not establish memory corruption or an uncaught exception. A sanitizer may have more specific evidence; retain both provenance and exit status.

The catalog also records: signal alone does not prove memory corruption. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Verified Toolchain execution

The formatted example above was tested with the installed Linux x86-64 `vix 3.0.0-dev.127227c` CLI. The command exited with status 134 and produced:

```console
$ vix run case.cpp --diagnostics=off
Compiling case 0.07s
error[R4001]: program terminated by signal 6
```

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L66)
- [`src/errors/RawLogDetectors.cpp` — Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/RawLogDetectors.cpp#L773)

<a id="related-diagnostics"></a>

## Related documentation

- [R0000](/docs/diagnostics/R0000/)
- [R4002](/docs/diagnostics/R4002/)
