# Portability and Execution Environments

Portable programming is not the claim that every operating system grants every system facility. Vix separates the concepts a developer uses from the providers that implement them and the host policies that decide whether an operation is permitted. The same error identity model can describe why an operation failed, but a filesystem sandbox, native process launcher and network reactor cannot be implemented by pretending their environments are interchangeable. A good cross-platform application therefore states which capabilities it needs, chooses a target configuration deliberately and tests both successful and denied paths.

| Capability | Linux / macOS / Windows | Android NDK (admitted ABIs) | WASI Preview 2 |
| --- | --- | --- | --- |
| Standard results, errors and time types | Public C++20 contracts | Public C++20 contracts | Public C++20 contracts |
| Files | Native OS provider | Native OS provider | Capability-constrained host access |
| Process creation | Native facility | Platform-dependent native availability | Unsupported by the admitted Process implementation |
| TCP Network | Native provider | Supported native build configuration | Cooperative provider; host-granted sockets only |
| Concurrency native workers | Native resource | Supported native worker configuration | `ExecutionResource::create` unavailable |
| Vix CLI | Host developer toolchain | Do not assume installation on-device | Do not assume a WASI-native CLI |

This matrix describes the programming capability and declared implementation boundaries, **not a record of completed device validation on every target**. A compile test proves that headers and objects can be built for a target; it does not prove that a sandbox grants access, a device can start the intended threads or an Android application lifecycle is correct. The [Native](/docs/portability/native), [Android](/docs/portability/android) and [WebAssembly](/docs/portability/webassembly) pages give deployment context, while [Core](/docs/portability/core) explains the portable contracts.
