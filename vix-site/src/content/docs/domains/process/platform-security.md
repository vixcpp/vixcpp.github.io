# Platform support and security

The source selects native providers for Linux, macOS, Windows and Android ARM64/x86-64 at API level 21 or newer. WASI Preview 2 has a compiled stub whose `spawn()` returns [`unsupported_capability`](/docs/reference/process/errors/unsupported_capability/); it does not start host processes. Other targets are rejected by the domain build configuration. The public examples and sanitizer runs here were executed on Linux x86-64. Source inspection is not a runtime qualification for Windows, macOS, Android or WASI.

| Area | Linux/Android POSIX provider | macOS provider | Windows provider |
| --- | --- | --- | --- |
| Creation | `fork` and `execve`, with an error-report pipe for pre-execution failure. | Modern supported SDKs can use `posix_spawn` with explicit file actions; a fork fallback exists. | `CreateProcessW` with UTF-16 command line and environment block. |
| Arguments | Separate `argv` strings passed to `execve`. | Separate `argv` strings passed through POSIX launch. | Vix quotes arguments for the Microsoft CRT parsing convention; a custom child parser can differ. |
| Environment names | Case-sensitive overlays. | Case-sensitive overlays. | Case-insensitive matching and ordered Unicode block. |
| Exit after forced termination | Signal termination classified `abnormal`; no exit code exposed. | Same classification. | Provider reports an `exited` status with the termination code. |
| Inherited handles | Newly made pipes are close-on-exec, but unrelated parent descriptors without close-on-exec may reach the child. | Modern `posix_spawn` uses close-on-exec-by-default; fallback behavior follows POSIX descriptor flags. | An explicit handle list limits inherited handles created or selected by the provider. |

A direct child executes with the operating-system permissions and environment given to it. The Process Domain is not a sandbox, credential broker or resource limiter. Treat executable selection, `PATH`, working directory, inherited variables, file handles and input arguments as security-sensitive. An `Executable::search_path` candidate can change before the OS launches it; select a trusted absolute path when program identity matters. Do not pass untrusted strings to an explicitly invoked shell without a separate shell-specific validation policy.

Vix does not expose process admission limits, CPU or memory quotas, process groups, session management, privilege reduction, or descendant cleanup. The application and operating system remain responsible for these. A child can produce unlimited output unless the application bounds what it reads or directs output to a controlled sink. A pipe's finite capacity can block both sides.

Exception-disabled builds retain the Process API, but allocation exhaustion follows Standard's fatal policy. The complete examples in this chapter were run on Linux x86-64; behavior on other platforms requires validation in those environments.

## Source code

- [Process.hpp — process handle, waiting, termination and pipe transfer](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp — Linux, macOS and Android provider](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp — Windows provider](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process overview](/docs/domains/process/)
- [Process API reference](/docs/reference/process/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Files Domain](/docs/domains/files/)
- [Platform support](/docs/domains/process/platform-security/)
