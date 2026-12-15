# Process

The Process Domain starts and manages native child programs. It separates executable selection, launch configuration, a running child handle, pipe endpoints and terminal status. A process has its own operating-system address space and lifetime; it is not a C++ function call or a Vix Concurrency task. The child may be written in any language that the host can execute.

The API is declared by `<vix/process/ProcessDomain.hpp>` in `vix::process`, with Vix Standard for `Result`, `Completion`, cancellation and deadlines, and Vix Files for paths and file-backed streams. It does not require a Concurrency execution resource. This chapter audits Vix source revision [`1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`](https://github.com/vixcpp/vix/tree/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process). The installed CLI used for the complete examples reports `vix 3.0.0-dev.127227c`; its revision is recorded separately. Runtime examples were tested on Linux x86-64.

## The operating-system boundary

An executable is a file the host can launch; a process is one execution of that program with an operating-system identity, address space, environment and working directory. The child can receive argument values and standard-stream handles from its parent, but it does not share the parent's C++ objects or automatically observe later changes to the parent's environment. It may finish before the parent next runs. Vix's `Process` object is the parent's handle for observing and controlling one child; destroying that object is distinct from the child exiting.

Standard input, output and error are byte streams backed by platform file descriptors or handles. A pipe connects a parent endpoint to one child stream, with finite buffering. An exit status describes termination of the child program. A `Result` error from `spawn()` or `wait()` instead describes failure of the parent's launch or observation operation. The child runs with the host permissions available to it; Process does not install a sandbox.

## The lifecycle

```text
Executable + ProcessSpec
          | spawn()
          v
    Process + optional pipe endpoints
          | wait() / wait(WaitOptions) / terminate()
          v
    ExitStatus or operation failure
          | destruction / endpoint close
          v
    parent resources released; child lifetime depends on its own state
```

[`Executable`](/docs/reference/process/types/executable/) selects a path or a name for `PATH` lookup. [`ProcessSpec`](/docs/reference/process/types/processspec/) owns arguments, an [`Environment`](/docs/reference/process/types/environment/), a working-directory choice and standard-stream policies. [`spawn()`](/docs/reference/process/functions/spawn/) launches one child and returns an owning [`Process`](/docs/reference/process/types/process/) or an error. A successful launch is separate from the child's eventual success. [`ExitStatus`](/docs/reference/process/types/exitstatus/) describes observed termination; a nonzero child exit is an observed status, not a failed `wait()`.

The parent and child have separate environments and working directories. A pipe connects bytes between them, but reading, writing and waiting can block. Destroying the `Process` object does not terminate the child. The parent must decide when to close pipes, wait, or request forced termination.

## Contract categories

| Category | Process example |
| --- | --- |
| Guaranteed by this API | Arguments are stored separately, pipe ownership transfers once, observed exit status is cached for repeated waits. |
| Current implementation detail | POSIX waiting probes with `waitpid(WNOHANG)` and short sleeps; Windows uses process handles and timed waits. Do not depend on polling intervals. |
| Application responsibility | Select trusted executables, bound child count and output handling, close unused pipe ends, and wait when confirmed termination matters. |
| Unsupported | A public shell, process groups, descendant-tree termination, detached-process control, asynchronous Process operations and built-in output collection. |
| Unspecified | Scheduling of the child relative to the parent, exact termination timing and OS resource limits. |
| Unverified here | Runtime behavior on Windows, macOS, Android and WASI beyond source inspection. |

## Relationship with ordinary C++

Process starts an external executable; it does not link a library into the caller's address space. The child can be written in C++, C, Rust, Go, Python or another language if the host can launch it with the selected executable and runtime dependencies. For in-process work, an ordinary function call, library target or C++ thread remains a different choice with different ownership and failure boundaries.

The public API uses [`files::Path`](/docs/reference/files/types/path/) for paths, [`files::File`](/docs/reference/files/types/file/) for file-backed streams, `std::span<std::byte>` for pipe buffers, and Vix Standard results, errors, cancellation tokens and deadlines for operation outcomes. A C++ `std::thread` can independently drain a pipe while the caller handles another stream, but the application must coordinate its buffer and endpoint lifetimes. No Process method submits work to the [Concurrency Domain](/docs/domains/concurrency/) or turns a synchronous pipe call into an asynchronous one.

## Read the model

- [Getting started](/docs/domains/process/getting-started/) runs a child and observes its exit.
- [Executables and arguments](/docs/domains/process/executables-and-arguments/) separates direct execution from shell syntax and explains lookup.
- [Environment and working directory](/docs/domains/process/environment-and-directory/) shows controlled child configuration.
- [Standard streams and pipes](/docs/domains/process/streams-and-pipes/) covers byte transfer, ownership, EOF and deadlocks.
- [Waiting and outcomes](/docs/domains/process/waiting-and-outcomes/) separates process status from Process operation errors.
- [Cancellation and deadlines](/docs/domains/process/cancellation-and-deadlines/) explains why stopping a wait leaves the child running.
- [Termination and cleanup](/docs/domains/process/termination-and-cleanup/) covers forced termination, reaping and resource release.
- [Ownership and thread safety](/docs/domains/process/ownership-and-thread-safety/) gives per-object rules.
- [Platform and security](/docs/domains/process/platform-security/) describes operating-system differences and trust boundaries.
- [Troubleshooting](/docs/domains/process/troubleshooting/) maps common failures to corrections.
- [API reference](/docs/domains/process/api-reference/) indexes every public declaration and error identity.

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
