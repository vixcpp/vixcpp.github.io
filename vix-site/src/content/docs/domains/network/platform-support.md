# Platform support and portability

The build selects source backends for Linux, Android ARM64/x86-64 at API level 21 or newer, macOS, Windows and `wasm32-wasip2` with the pinned wasi-libc provider. Browser WebAssembly, WASI Preview 1 and Emscripten raw TCP are rejected by configuration. Source selection is distinct from a completed build and runtime verification. This documentation's complete programs and local tests ran on Linux x86-64 only.

| Platform source | Native mechanism | Evidence and limit |
| --- | --- | --- |
| Linux | `epoll`, `eventfd`, POSIX sockets | Local Linux x86-64 build, loopback and focused tests passed. Other Linux architectures and libc variants were not run here. |
| Android | Linux-family reactor and Bionic sockets | CMake restricts ABI and API level. No Android runtime test in this review. |
| macOS | `kqueue` and POSIX sockets | Backend inspected; runtime behavior not verified in this review. |
| Windows | Winsock sockets and `WSAPoll` | Backend inspected; runtime behavior not verified in this review. |
| WASI Preview 2 | Cooperative wasi-libc socket and polling adapter | Source-level integration only here. Background provider and blocking `run()` are unsupported; no runtime verification in this review. |

IPv6 type availability does not guarantee that the host has an enabled IPv6 interface or a reachable peer. Scope IDs are numeric. Error mappings, socket limits, readiness scheduling and shutdown behavior can differ by OS. Do not generalize the observed Linux loopback timings or failure text to another platform. The public `Result` and `Completion` shape is common, but platform-specific native conditions can determine the identity and context of an error.

## Source code

- [Public provider and operation declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp) — launch, progression and synchronous runner.
- [TCP connection declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/TcpConnection.hpp) — stream transfer and closure.
- [Network implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp) — connection, listener and operation behavior.
- [Engine implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp) — readiness, deadlines, continuations and shutdown.
- [Linux reactor](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/LinuxReactor.cpp) and [POSIX sockets](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/PosixSocket.cpp) — Linux-family readiness and socket operations.
- [macOS reactor](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/MacReactor.cpp) — `kqueue` backend.
- [Windows reactor](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsReactor.cpp) and [Windows sockets](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsSocket.cpp) — Winsock backend.
- [WASI reactor](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WasiReactor.cpp) — cooperative Preview 2 source adapter.

## Related documentation

- [Network overview](/docs/domains/network/)
- [Network API reference](/docs/reference/network/)
- [Vix Standard](/docs/standard/)
- [Concurrency Domain](/docs/domains/concurrency/)
- [Platform support](/docs/domains/network/platform-support/)
- [Diagnostics](/docs/diagnostics/)
