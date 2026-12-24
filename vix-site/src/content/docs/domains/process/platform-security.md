## Platform support and security {#platform-security}

Process provides native launch on Linux, macOS, Windows and Android ARM64/x86-64 at API level 21 or newer. On WASI Preview 2 the API compiles, but `spawn()` returns [`unsupported_capability`](/docs/reference/process/errors/unsupported_capability/) because the target does not provide native child-process creation. Other targets are not selected by the Domain build. The examples on this site were executed on Linux x86-64; platform-specific runtime behavior needs verification on the corresponding platform.

### Availability by target {#platform-security--availability-by-target}

| Target | API and provider | Child launch | Validation in this documentation work |
| --- | --- | --- | --- |
| Linux x86-64 | Native POSIX provider | Available under host permissions and resource limits. | Examples compiled and run with Vix 3.0.2. |
| macOS | Native POSIX provider | Available under host permissions and resource limits. | Provider and public headers checked; examples not run here. |
| Windows | Native Windows provider | Available under host permissions and resource limits. | Provider and public headers checked; examples not run here. |
| Android ARM64/x86-64, API 21+ | Native POSIX provider | Subject to device permissions and available executables. | Provider and build gate checked; device execution not performed here. |
| WASI Preview 2 | Public API and unsupported launch provider | [`spawn()`](/docs/reference/process/functions/spawn/) returns [`unsupported_capability`](/docs/reference/process/errors/unsupported_capability/). | Stub and build gate checked; no host-process launch claimed. |

| Area | Linux/Android POSIX provider | macOS provider | Windows provider |
| --- | --- | --- | --- |
| Creation | `fork` and `execve`, with an error-report pipe for pre-execution failure. | Modern supported SDKs can use `posix_spawn` with explicit file actions; a fork fallback exists. | `CreateProcessW` with UTF-16 command line and environment block. |
| Arguments | Separate `argv` strings passed to `execve`. | Separate `argv` strings passed through POSIX launch. | Vix quotes arguments for the Microsoft CRT parsing convention; a custom child parser can differ. |
| Environment names | Case-sensitive overlays. | Case-sensitive overlays. | Case-insensitive matching and ordered Unicode block. |
| Exit after forced termination | Signal termination classified `abnormal`; no exit code exposed. | Same classification. | Provider reports an `exited` status with the termination code. |
| Inherited handles | Newly made pipes are close-on-exec, but unrelated parent descriptors without close-on-exec may reach the child. | Modern `posix_spawn` uses close-on-exec-by-default; fallback behavior follows POSIX descriptor flags. | An explicit handle list limits inherited handles created or selected by the provider. |

### Trust boundary {#platform-security--trust-boundary}

A direct child executes with the operating-system permissions and environment given to it. The Process Domain is not a sandbox, credential broker or resource limiter. Treat executable selection, `PATH`, working directory, inherited variables, file handles and input arguments as security-sensitive. An `Executable::search_path` candidate can change before the OS launches it; select a trusted absolute path when program identity matters. Do not pass untrusted strings to an explicitly invoked shell without a separate shell-specific validation policy.

### Resource limits {#platform-security--resource-limits}

Vix does not expose process admission limits, CPU or memory quotas, process groups, session management, privilege reduction, or descendant cleanup. The application and operating system remain responsible for these. A child can produce unlimited output unless the application bounds what it reads or directs output to a controlled sink. A pipe's finite capacity can block both sides.

Exception-disabled builds retain the Process API, but allocation exhaustion follows Standard’s fatal policy. Native launch, pipe I/O and waiting can consume handles, memory and blocking time; the host sets the actual limits.

### Source code {#platform-security--source-code}

- [Process.hpp: process handle, waiting, termination and pipe transfer](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp: Linux, macOS and Android provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp: Windows provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

### Related documentation {#platform-security--related-documentation}

- [Process overview](/docs/domains/process/)
- [Process API reference](/docs/reference/process/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Files Domain](/docs/domains/files/)
- [Platform support](/docs/domains/process/#platform-security)
