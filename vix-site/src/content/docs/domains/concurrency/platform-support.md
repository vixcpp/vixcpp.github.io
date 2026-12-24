## Platform support and limitations {#platform-support}

Vix 3.0.2 provides native Concurrency workers on Linux, macOS, Windows and Android ARM64 or x86-64 at API level 21 or later. WASI Preview 2 builds a provider that returns [`execution_unavailable`](/docs/reference/concurrency/errors/execution_unavailable/) from resource creation; it does not emulate workers. Other targets can be rejected by the build configuration. Presence of a provider and successful compilation do not establish identical runtime behavior on every target. The complete examples in this section were run on Linux x86-64 with `vix 3.0.2`; other listed targets were not runtime-tested for this documentation update.

The Domain requires C++20, Vix Standard, native thread support on the selected platform, and the installed Concurrency library. Exception-disabled builds preserve the result API, but user callables must not throw. The source has a compile-only exception-disabled test; runtime behavior of native thread creation failures with an exception-disabled Standard Library is not qualified. A resource has one deadline observer in addition to its configured work workers. There is no hard real-time scheduling, bounded response latency, deterministic worker assignment, fairness guarantee, automatic isolation of user code, or built-in protection from data races. Work inside a callable can allocate or block without a resource-imposed bound.

For long-running services, select a finite admission policy, maintain an external resource owner, design callables to return under cancellation, retain borrowed inputs until terminal publication, and retain notification captures until callback quiescence. Plan for errors from resource creation, submission, work completion, notifications and shutdown separately. Verify on each deployment platform, including the chosen compiler, Standard Library, sanitizer configuration and runtime workload.

Concurrency is independent of the Files Domain's synchronous filesystem operations. Network, Process, TLS and HTTP expose their own operation or resource contracts; sharing Standard `Completion`, cancellation or deadline types does not place those operations on this resource's worker pool.

### Target matrix {#platform-support--target-matrix}

The [provider selection in the published build](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/CMakeLists.txt) establishes which implementation is selected. An installed header or a source provider is not a runtime qualification for a particular compiler, architecture or host.

| Target | Provider selected by the source build | Runtime checked for this documentation |
| --- | --- | --- |
| Linux x86-64 | Native workers and deadline observer | Yes, with the Vix 3.0.2 host SDK and focused source tests. |
| Linux ARM64 | Native provider | No. |
| macOS Intel and Apple Silicon | Native provider | No. |
| Windows x86-64 | Native provider | No. |
| Android ARM64 and x86-64, API 21+ | Native provider; other ABIs or older API levels are rejected by this build | No. |
| WASI Preview 2 (`wasm32-wasip2`) | Unsupported-execution provider; `create()` returns `execution_unavailable` | No runtime test in this documentation update. |

The platform's C++20 library, thread facilities, toolchain and installed SDK must still be available. The private observer thread exists on native providers even if no work deadline is supplied. On WASI, no cooperative fallback, worker or observer is created.

<a id="platform-support--source-code"></a><a id="platform-support--related-documentation"></a>
