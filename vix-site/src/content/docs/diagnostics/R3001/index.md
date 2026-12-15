# R3001: Data race

`runtime.thread_data_race` is a runtime diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

ThreadSanitizer reported conflicting accesses without the required synchronization. Examine both access stacks and the shared object lifetime. Availability and reliability of ThreadSanitizer depend on the host environment.

## Required evidence

Corroborated data race report. Supported evidence sources: ThreadSanitizer. Permitted severities: error|warning.

## Common cause

Unsynchronized conflicting accesses to shared memory.

## Example

```cpp
#include <thread>

int value = 0;

int main()
{
    std::thread a(
        []
        {
            ++value;
        });
    ++value;
    a.join();
}
```

With the installed `vix 3.0.0-dev.127227c` CLI on Linux x86-64, `vix run R3001.cpp --tsan` returned status 66 and printed:

```console
Compiling R3001...
Compiling R3001 0.69s
error[R3001]: data race
  --> R3001.cpp:12
  = related (conflicting access)
  --> R3001.cpp:10
  = related (thread creation)
  --> ../sysdeps/nptl/libc_start_call_main.h:58
```

Compilation times and sanitizer report locations can vary across toolchains and runs. A sanitizer result is evidence for this execution, not a proof that every defect will be detected.

## What to check

For this counter, include `<atomic>` and use `std::atomic<int> value{0};` with atomic increments, or guard all accesses with the same mutex. Atomic counters do not repair every shared-state protocol.

## Limits of this classification

Corroborated sanitizer attribution is implemented for supported POSIX report destinations. Windows sanitizer report attribution remains unsupported: preserve raw backend output. Same-privilege child code can forge artifacts; operational provenance is not authentication. Missing reports, runtime initialization failure or sanitizer-shaped stdout/stderr do not justify a specialized runtime identity. Source columns are shown only when reported. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: TSan availability depends on host. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L55)
- [`src/diagnostics/SanitizerDiagnostic.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L104)

<a id="related-diagnostics"></a>

## Related documentation

- [R0000](/docs/diagnostics/R0000/)
