## Ownership and thread safety {#ownership-and-thread-safety}

### Configuration and borrowed resources {#ownership-and-thread-safety--configuration-and-borrowed-resources}

[`Executable`](/docs/reference/process/types/executable/), [`Environment`](/docs/reference/process/types/environment/) and [`ProcessSpec`](/docs/reference/process/types/processspec/) are configuration objects. `ProcessSpec` copies its arguments and holds independent mutable configuration; the `Executable` and `Environment` values share immutable internal state across copies. File-backed stream policies are a deliberate exception: they contain a borrowed `files::File*` until `spawn()` duplicates the native handle. Keep that File alive and open with compatible access through launch. Moving a configuration object transfers its state; do not use a moved-from object unless its API explicitly permits it.

### Process handle and pipe endpoints {#ownership-and-thread-safety--process-handle-and-pipe-endpoints}

[`Process`](/docs/reference/process/types/process/) exclusively owns a control record and any pipe endpoints not yet transferred. It is move-constructible and noncopyable. A moved-from `Process` cannot be used for methods; the provider treats that as a contract fault and terminates. `take_stdin()`, `take_stdout()` and `take_stderr()` transfer one endpoint each exactly once. The returned [`ChildInput`](/docs/reference/process/types/childinput/) or [`ChildOutput`](/docs/reference/process/types/childoutput/) independently owns its endpoint and can outlive the `Process` C++ object, although the child may already have exited.

### Ownership at a glance {#ownership-and-thread-safety--ownership-at-a-glance}

| Value | What it owns or borrows |
| --- | --- |
| `Executable` and `Environment` | Copyable selection and environment values; their immutable backing can be shared. |
| `ProcessSpec` | Copyable arguments and configuration; file-backed stream policies borrow an open `files::File` through `spawn()`. |
| `Process` | Move-only observation record and parent pipe endpoints not yet taken. |
| `ChildInput` and `ChildOutput` | Move-only pipe endpoints; explicit `close()` reports errors that destruction cannot report. |
| `ProcessId`, `ExitStatus`, `WaitOptions` | Values representing identity, observed termination, or wait constraints; none owns the child process itself. |

A [`Result<Process>`](/docs/reference/standard/types/result/) owns its successful value until `take()` moves that `Process` into the caller. After `take()`, do not inspect the consumed result as if it still held the process. A borrowed `files::File` must remain open until `spawn()` finishes preparing its native duplicate; closing the parent file afterward does not close the child’s duplicated stream.

### Concurrent access {#ownership-and-thread-safety--concurrent-access}

| Object or operation | Concurrent use established by source/tests | Exclusive boundary |
| --- | --- | --- |
| Independent specs or processes | Separate objects can be used from separate threads. | Shared parent OS resources, such as an inherited file, still follow their own rules. |
| One `Process` observation record | Multiple waiters synchronize cached status; termination may race with exit and observation. | Do not move or destroy the same C++ `Process` while a method runs through it. Pipe-transfer members mutate unsynchronized endpoint fields; serialize them. |
| `ChildInput` or `ChildOutput` | An input endpoint and an output endpoint can make progress independently. | The same endpoint object has an unsynchronized descriptor and close state. Do not race read/write with close, move or destruction of that object. |
| `ProcessSpec` | Copies can be configured independently. | Mutating and reading or copying the same spec concurrently needs external synchronization. |
| `Environment` and `Executable` | Copied immutable state can be read or used independently. | Assignment, move and destruction of the same object cannot race with a member call. |
| `ExitStatus` and `ProcessId` | Independent value copies can be read concurrently. | Mutating a shared value object requires ordinary C++ synchronization. |

A numeric ID does not own or protect a process. Waiting, termination and pipe I/O are separate operations with separate lifetimes. Retain buffers passed to a blocking read or write until the call returns. `read_some()` writes only the returned number of bytes into the supplied span; `write_some()` may consume only part of it. `wait()` gives process-status synchronization, not automatic synchronization for application data concurrently accessed by other threads.

### Source code {#ownership-and-thread-safety--source-code}

- [Process.hpp: process handle, waiting, termination and pipe transfer](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp: Linux, macOS and Android provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp: Windows provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

### Related documentation {#ownership-and-thread-safety--related-documentation}

- [Process overview](/docs/domains/process/)
- [Process API reference](/docs/reference/process/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Files Domain](/docs/domains/files/)
- [Platform support](/docs/domains/process/#platform-security)
