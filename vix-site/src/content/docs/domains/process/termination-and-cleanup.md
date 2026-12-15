# Termination and cleanup

[`Process::terminate()`](/docs/reference/process/types/process/#terminate) requests forced termination of the **managed child**, not of an arbitrary PID. On Linux, macOS and Android the provider sends `SIGKILL`; on Windows it calls `TerminateProcess` with exit code 1. It returns a `Result<void>` for the request, not proof that the child has reached a terminal state. Call `wait()` to confirm. A child already observed as exited returns [`already_exited`](/docs/reference/process/errors/already_exited/); a race with exit or an OS error can produce a different result. Forced termination does not give the child an ordinary cleanup opportunity. No graceful signal API, process-group kill or descendant-tree termination is exposed. A child that starts other processes can leave them running.

Destruction of [`Process`](/docs/reference/process/types/process/) closes parent pipe endpoints it still owns and releases parent control state. It does **not** terminate the child or wait for it. On POSIX, an abandoned child record is handed to a process-lifetime reaper thread, which later collects its exit status; that mechanism does not wait in the destructor or give the caller a result. On Windows, destruction closes the process observation handle, and the child continues independently. `ChildInput` and `ChildOutput` destructors close their owned endpoints without reporting a close error; use explicit `close()` if the error matters.

```text
child running  -> child exits -> status observed/reaped -> parent handle released
       |                |
       +-- Process object may already have been destroyed
```

A running child, a terminated child, a collected status and a destroyed C++ handle are different states. POSIX child reaping prevents an abandoned managed child from remaining a zombie indefinitely while the parent process stays alive, subject to the reaper thread making progress. A child may become orphaned if its parent process itself terminates; Vix does not manage that hierarchy. Process identifiers can be reused by the OS, so [`ProcessId`](/docs/reference/process/types/processid/) is a Vix observation identity, not a durable native authority.

A failed `spawn()` cleans up its prepared pipe and native launch resources as implemented, but a post-creation failure can still require provider-specific child cleanup. Do not treat `spawn()` as a transaction over effects performed by the external program. For controlled application shutdown, stop starting new children, close or drain communication endpoints, request termination only when policy requires it, and wait for each child whose confirmed exit matters.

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
