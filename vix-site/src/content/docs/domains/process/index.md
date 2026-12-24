# Process

The Process Domain starts and manages native child programs. It separates executable selection, launch configuration, a running child handle, pipe endpoints and terminal status. A process has its own operating-system address space and lifetime; it is not a C++ function call or a Vix Concurrency task. The child may be written in any language that the host can execute.

In Vix 3.0.2, include `<vix/process/ProcessDomain.hpp>` and use the `vix::process` namespace. Process uses [Standard](/docs/standard/) for results, errors and constrained waits, and [Files](/docs/domains/files/) for paths and file-backed streams. The `Process` SDK component depends directly on Standard and Files; it does not require a Concurrency execution resource. Select it through [`vix.toml`](/docs/toolchain/manifests/vix-toml/#field-targets-sdk) for a native project.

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

<a id="contract-categories"></a>
## Scope and limits

Process launches a child directly with separate arguments. It can configure the child's environment, working directory and standard streams, transfer pipe endpoints, observe termination and request forced termination. It does not parse shell commands or collect all output automatically. [Guarantees and limitations](/docs/domains/process/#guarantees-and-limitations) explains the precise boundary, including blocking operations, waiting deadlines and process-tree management.

The parent selects trusted executables, limits the number of children and the volume of data it retains, closes unused pipe ends, and waits when confirmed termination matters. A deadline or cancellation token can stop one wait; neither stops the child. Platform availability and native differences are covered in [platform support and security](/docs/domains/process/#platform-security).

## Relationship with ordinary C++

Process starts an external executable; it does not link a library into the caller's address space. The child can be written in C++, C, Rust, Go, Python or another language if the host can launch it with the selected executable and runtime dependencies. For in-process work, an ordinary function call, library target or C++ thread remains a different choice with different ownership and failure boundaries.

| Choose | When the work belongs there |
| --- | --- |
| Function call or linked library | Work can share the caller’s C++ objects and failure boundary. |
| `std::thread` or the [Concurrency Domain](/docs/domains/concurrency/) | Work should execute within this process and share its address space under explicit synchronization. |
| Process | A separate executable, address space, environment or operating-system lifecycle is needed. |
| Explicit shell process | The application intentionally needs shell syntax and accepts responsibility for quoting and trust. |

The public API uses [`files::Path`](/docs/reference/files/types/path/) for paths, [`files::File`](/docs/reference/files/types/file/) for file-backed streams, `std::span<std::byte>` for pipe buffers, and Vix Standard results, errors, cancellation tokens and deadlines for operation outcomes. A C++ `std::thread` can independently drain a pipe while the caller handles another stream, but the application must coordinate its buffer and endpoint lifetimes. No Process method submits work to the [Concurrency Domain](/docs/domains/concurrency/) or turns a synchronous pipe call into an asynchronous one.

## Read the model

- [Getting started](/docs/domains/process/#getting-started) runs a child and observes its exit.
- [Executables and arguments](/docs/domains/process/#executables-and-arguments) separates direct execution from shell syntax and explains lookup.
- [Environment and working directory](/docs/domains/process/#environment-and-directory) shows controlled child configuration.
- [Standard streams and pipes](/docs/domains/process/#streams-and-pipes) covers byte transfer, ownership, EOF and deadlocks.
- [Waiting and outcomes](/docs/domains/process/#waiting-and-outcomes) separates process status from Process operation errors.
- [Cancellation and deadlines](/docs/domains/process/#cancellation-and-deadlines) explains why stopping a wait leaves the child running.
- [Termination and cleanup](/docs/domains/process/#termination-and-cleanup) covers forced termination, reaping and resource release.
- [Ownership and thread safety](/docs/domains/process/#ownership-and-thread-safety) gives per-object rules.
- [Platform and security](/docs/domains/process/#platform-security) describes operating-system differences and trust boundaries.
- [Guarantees and limitations](/docs/domains/process/#guarantees-and-limitations) collects the Process contract boundaries.
- [Troubleshooting](/docs/domains/process/#troubleshooting) maps common failures to corrections.
- [API reference](/docs/domains/process/api-reference/) indexes every public declaration and error identity.

## Source code

- [Process.hpp: process handle, waiting, termination and pipe transfer](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp: Linux, macOS and Android provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp: Windows provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process overview](/docs/domains/process/)
- [Process API reference](/docs/reference/process/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Files Domain](/docs/domains/files/)
- [Platform support](/docs/domains/process/#platform-security)
