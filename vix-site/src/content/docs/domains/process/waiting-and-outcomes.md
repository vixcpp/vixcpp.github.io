# Waiting and outcomes

[`Process::wait()`](/docs/reference/process/types/process/#wait) blocks the caller until the child terminates or observation fails, returning `Result<ExitStatus>`. It does not use a Concurrency resource, suspend a coroutine or consume stdout or stderr. The provider caches an observed status, so repeated waits return that status. Multiple callers may wait on the same live `Process` observation record; the provider synchronizes status collection. Moving or destroying the C++ `Process` object while another thread calls a method through it is a separate unsafe race.

[`wait(WaitOptions)`](/docs/reference/process/types/process/#wait-options) returns a terminal [`Completion<ExitStatus>`](/docs/reference/standard/types/completion/). Success contains an observed status; `Cancelled` means the wait stopped because its token was requested; `Failure` can contain `wait_timed_out` or an observation error. The implementation probes child termination before checking cancellation and deadline on each iteration. A child whose exit is observed first yields success even when cancellation or expiry was requested. If the request is observed first, a later ordinary wait can still retrieve the child's eventual status. This operation blocks the calling thread while polling; it is not asynchronous execution.

[`ExitStatus`](/docs/reference/process/types/exitstatus/) has [`ExitKind`](/docs/reference/process/enums/exitkind/) `exited` or `abnormal`, an optional 32-bit `exit_code()`, and `succeeded()`, which requires a normal exit with code zero. On POSIX, signal termination is classified `abnormal` without a code. On Windows, `GetExitCodeProcess` supplies a code even after `TerminateProcess`; the provider classifies that as `exited`. Do not infer a POSIX signal number or a portable reason for termination from this value. A nonzero exit code belongs to the child program's contract; it does not mean Vix failed to launch or wait.

Three checks answer different questions:

| Check | What it establishes |
| --- | --- |
| `spawn(spec)` returns a `Process` | Native launch succeeded according to the provider. It does not establish that user code will run to completion. |
| `wait()` returns `ExitStatus` | Vix observed process termination and cached a status. |
| `status.succeeded()` | The child reported normal exit code zero under this API. |

A child can terminate before the parent receives the `Process` object. The handle remains valid for status observation. Waiting for process exit does not imply that a parent has drained all pipe bytes; a reader must still consume them to EOF or close its endpoint.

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
