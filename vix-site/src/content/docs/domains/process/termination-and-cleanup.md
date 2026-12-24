## Termination and cleanup {#termination-and-cleanup}

[`Process::terminate()`](/docs/reference/process/types/process/#terminate) requests forced termination of the **managed child**, not of an arbitrary PID. On Linux, macOS and Android the provider sends `SIGKILL`; on Windows it calls `TerminateProcess` with exit code 1. It returns a `Result<void>` for the request, not proof that the child has reached a terminal state. Call `wait()` to confirm. A child already observed as exited returns [`already_exited`](/docs/reference/process/errors/already_exited/); a race with exit or an OS error can produce a different result. Forced termination does not give the child an ordinary cleanup opportunity. No graceful signal API, process-group kill or descendant-tree termination is exposed. A child that starts other processes can leave them running.

Destruction of [`Process`](/docs/reference/process/types/process/) closes parent pipe endpoints it still owns and releases parent control state. It does **not** terminate the child or wait for it. On POSIX, an abandoned child record is handed to a process-lifetime reaper thread, which later collects its exit status; that mechanism does not wait in the destructor or give the caller a result. On Windows, destruction closes the process observation handle, and the child continues independently. `ChildInput` and `ChildOutput` destructors close their owned endpoints without reporting a close error; use explicit `close()` if the error matters.

### Separate lifecycle decisions {#termination-and-cleanup--separate-lifecycle-decisions}

| Parent action | What it establishes | What remains |
| --- | --- | --- |
| Close a pipe endpoint | Releases that parent endpoint; a writer close may allow the child to see EOF. | The child can continue running. |
| Cancel or time out a wait | Stops that waiting operation with a Completion outcome. | The child still needs a lifecycle decision. |
| `terminate()` succeeds | The provider accepted the forced termination request. | Observe the terminal state with `wait()`; a race can affect the observed outcome. |
| `wait()` succeeds | The parent has an [`ExitStatus`](/docs/reference/process/types/exitstatus/) for the managed child. | Decide whether its exit code satisfies the application’s contract. |
| Destroy `Process` | Releases the parent’s remaining handle and untransferred pipes. | The child is not automatically killed or awaited. |

For a child that must not outlive a task, keep its `Process` handle until you have made an explicit policy decision. If a constrained wait stops, check whether the task should continue, request forced termination only if appropriate, and perform a final wait when confirmed exit matters. Close or drain pipes so a child waiting on communication can make progress. These steps are application policy; Process does not supervise descendants or impose a lifetime limit on the child.

A running child, a terminated child, a collected status and a destroyed C++ handle are different states. POSIX child reaping prevents an abandoned managed child from remaining a zombie indefinitely while the parent process stays alive, subject to the reaper thread making progress. A child may become orphaned if its parent process itself terminates; Vix does not manage that hierarchy. Process identifiers can be reused by the OS, so [`ProcessId`](/docs/reference/process/types/processid/) is a Vix observation identity, not a durable native authority.

A failed `spawn()` cleans up its prepared pipe and native launch resources as implemented, but a post-creation failure can still require provider-specific child cleanup. Do not treat `spawn()` as a transaction over effects performed by the external program. For controlled application shutdown, stop starting new children, close or drain communication endpoints, request termination only when policy requires it, and wait for each child whose confirmed exit matters.

### Source code {#termination-and-cleanup--source-code}

- [Process.hpp: process handle, waiting, termination and pipe transfer](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp: Linux, macOS and Android provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp: Windows provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

### Related documentation {#termination-and-cleanup--related-documentation}

- [Process overview](/docs/domains/process/)
- [Process API reference](/docs/reference/process/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Files Domain](/docs/domains/files/)
- [Platform support](/docs/domains/process/#platform-security)
