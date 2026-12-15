# Platform support and limitations

The source selects native work workers for Linux, macOS, Windows and Android ARM64 or x86-64 with API level 21 or later. WASI Preview 2 builds a stub that returns [`execution_unavailable`](/docs/reference/concurrency/errors/execution_unavailable/) from resource creation; it does not emulate workers. Other targets may be rejected by the source build configuration. This is a source availability statement, not a claim that all listed targets received equal runtime validation. The complete examples on this site were executed on Linux x86-64 with installed `vix 3.0.0-dev.127227c`; the audited source is revision `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. Windows, macOS, Android and WASI behavior was inspected in source but not qualified by these local executions.

The Domain requires C++20, Vix Standard, native thread support on the selected platform, and the installed Concurrency library. Exception-disabled builds preserve the result API, but user callables must not throw. The source has a compile-only exception-disabled test; runtime behavior of native thread creation failures with an exception-disabled Standard Library is not qualified. A resource has one deadline observer in addition to its configured work workers. There is no hard real-time scheduling, bounded response latency, deterministic worker assignment, fairness guarantee, automatic isolation of user code, or built-in protection from data races. Work inside a callable can allocate or block without a resource-imposed bound.

For long-running services, select a finite admission policy, maintain an external resource owner, design callables to return under cancellation, retain borrowed inputs until terminal publication, and retain notification captures until callback quiescence. Plan for errors from resource creation, submission, work completion, notifications and shutdown separately. Verify on each deployment platform, including the chosen compiler, Standard Library, sanitizer configuration and runtime workload.

Concurrency is independent of the Files Domain's synchronous filesystem operations. Network, Process, TLS and HTTP expose their own operation or resource contracts; sharing Standard `Completion`, cancellation or deadline types does not place those operations on this resource's worker pool.
## Source code

- [ExecutionResource.hpp — public declarations and inline submission machinery](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp — worker, deadline, notification and shutdown implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

- [ExecutionResourceWasi.cpp — WASI unsupported provider](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResourceWasi.cpp)
- [CMakeLists.txt — native provider selection](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/CMakeLists.txt)

## Related documentation

- [Concurrency overview](/docs/domains/concurrency/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Standard time and deadlines](/docs/standard/time/)
- [Platform support](/docs/domains/concurrency/platform-support/)
