# vix::process::Process

**Header:** `<vix/process/Process.hpp>` · **Namespace:** `vix::process`

Move-only managed child handle. Preserve its lifetime during member calls; serialize endpoint transfer and destruction against other access.

## Declaration

```cpp
class Process;
```

## Public operations

| Declaration | Contract |
| --- | --- |
| [`Process() = delete`](#process-delete) | Obtain a process through spawn(). |
| [`Process(const Process &) = delete`](#process-const-process-delete) | Exclusive ownership. |
| [`Process &operator=(const Process &) = delete`](#process-operator-const-process-delete) | Exclusive ownership. |
| [`Process(Process &&) noexcept`](#process-process-noexcept) | Transfers process observation and untransferred endpoints. |
| [`Process &operator=(Process &&) = delete`](#process-operator-process-delete) | Move assignment is unavailable. |
| [`~Process() noexcept`](#process-noexcept) | Closes untransferred endpoints and releases control resources; does not kill or wait for the child. |
| [`ProcessId id() const noexcept`](#processid-id-const-noexcept) | Returns opaque diagnostic identity; do not parse it as a native PID. |
| [`vix::Result<ExitStatus> wait()`](#vix-result-exitstatus-wait) | Blocks until termination is observed or waiting fails; repeated waits return cached status. |
| [`vix::Completion<ExitStatus> wait(WaitOptions)`](#vix-completion-exitstatus-wait-waitoptions) | Blocks with optional cancellation/deadline; stopping the wait does not stop the child. Concurrent waits share observation. |
| [`vix::Result<void> terminate()`](#vix-result-void-terminate) | Requests forced termination of this child only; does not wait for confirmation. |
| [`vix::Result<ChildInput> take_stdin()`](#vix-result-childinput-take-stdin) | Transfers piped stdin writer once; errors if not piped or already taken. |
| [`vix::Result<ChildOutput> take_stdout()`](#vix-result-childoutput-take-stdout) | Transfers piped stdout reader once; errors if not piped or already taken. |
| [`vix::Result<ChildOutput> take_stderr()`](#vix-result-childoutput-take-stderr) | Transfers piped stderr reader once; errors if not piped or already taken. |


### `Process() = delete`

Obtain a process through spawn().


### `Process(const Process &) = delete`

Exclusive ownership.

<span id="assignment"></span>

### `Process &operator=(const Process &) = delete`

Exclusive ownership.


### `Process(Process &&) noexcept`

Transfers process observation and untransferred endpoints.


### `Process &operator=(Process &&) = delete`

Move assignment is unavailable.

<span id="destructor-process"></span>

### `~Process() noexcept`

Closes untransferred endpoints and releases control resources; does not kill or wait for the child.

<span id="id"></span>

### `ProcessId id() const noexcept`

Returns opaque diagnostic identity; do not parse it as a native PID.

<span id="wait"></span>

### `vix::Result<ExitStatus> wait()`

Blocks until termination is observed or waiting fails; repeated waits return cached status.

<span id="wait-options"></span>

### `vix::Completion<ExitStatus> wait(WaitOptions)`

Blocks with optional cancellation/deadline; stopping the wait does not stop the child. Concurrent waits share observation.

<span id="terminate"></span>

### `vix::Result<void> terminate()`

Requests forced termination of this child only; does not wait for confirmation.

<span id="take-stdin"></span>

### `vix::Result<ChildInput> take_stdin()`

Transfers piped stdin writer once; errors if not piped or already taken.

<span id="take-stdout"></span>

### `vix::Result<ChildOutput> take_stdout()`

Transfers piped stdout reader once; errors if not piped or already taken.

<span id="take-stderr"></span>

### `vix::Result<ChildOutput> take_stderr()`

Transfers piped stderr reader once; errors if not piped or already taken.

## Ownership, failure and concurrency

The handle owns parent-side observation and any untaken pipe endpoints. The child can outlive its destruction. `wait()` observes and caches termination; `terminate()` requests forced termination without waiting. Concurrent waits are synchronized by the provider, but do not concurrently move or destroy the object or transfer its endpoints. No operation here manages descendants.

## Observation and terminal state

A successful `spawn()` returns a valid handle even when the child exits immediately. `wait()` is synchronous: it does not drain pipes, drive an execution context, or run a shell. Once the provider observes exit, it stores one `ExitStatus` in the shared process record. Later waits return that status. A nonzero child exit is a successful observation with `succeeded() == false`; a failed `Result` instead means observation itself failed. On POSIX the provider may report `observation_lost` if another actor consumed status outside this handle.

The `WaitOptions` overload observes cancellation and a monotonic deadline between nonblocking status probes. It can return `Cancelled` or a failure with `wait_timed_out` while the child remains live. It checks for exit first, so an exit racing with cancellation or expiry may win. Neither overload consumes a pipe or changes its ownership.

`terminate()` sends `SIGKILL` on POSIX or uses `TerminateProcess` on Windows. A successful request is not confirmed exit; call `wait()` afterward. It targets only the managed child, not its descendants. A request after observed exit reports `already_exited`; a request racing with exit can report another OS-dependent outcome.

`take_stdin()`, `take_stdout()` and `take_stderr()` each require that stream's own `pipe()` mode. Each succeeds once and transfers its parent endpoint. `merge_with_stdout()` does not create a separate stderr endpoint. Endpoint transfer is not synchronized against concurrent calls on the same `Process` object. The returned endpoint may outlive the `Process` object, although its pipe can still become broken or reach EOF.

## Cleanup and exceptions

Destruction releases untransferred endpoints and parent-side control resources without waiting. On POSIX a background reaper collects status for an abandoned managed child while the parent process remains active; on Windows the child continues after its observation handle closes. Destructors cannot report native close errors. The explicit `noexcept` declarations above are the only per-member C++ exception guarantees declared by this header; ordinary launch and wait failures are represented through their return types. Do not destroy the object while another thread is inside a member call.

## Source code

- [Process.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Process.hpp)
- [POSIX provider — Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider — process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)
- [WASI provider — unsupported launch boundary](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Conceptual contract](/docs/domains/process/termination-and-cleanup/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
