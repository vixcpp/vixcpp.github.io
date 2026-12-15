# Process — Launching and observing native programs

A child process is a separate operating-system execution context rather than a function call. Launching it can fail before the program starts, it can finish with a nonzero exit code without violating any operating-system API contract, or the parent can have difficulty collecting its output or termination status. The Vix Process Domain keeps these distinctions visible through `Executable`, `ProcessSpec`, `Process`, `ExitStatus` and standard-stream handles. Its errors use the Standard result model, while cancellable waiting reports completion separately from the child's actual lifetime.

## Selecting what to execute

Use `Executable::path(Path)` when the executable location is explicit, or `Executable::search_path(string_view)` when selection should follow the appropriate executable search rules. Selecting an `Executable` does not start a child; it constructs a validated description for a later spawn attempt. Avoid invoking an untrusted string through an implicit shell just because it contains spaces or symbols. `ProcessSpec` receives an `Executable`, and each `add_argument(string_view)` adds one argument rather than concatenating a command line that then needs unsafe reparsing. This keeps data separate from executable selection and makes the intended arguments clear in reviews and tests.

The working directory is configured explicitly with `set_working_directory(Path)`, which returns a `Result` because the request can be invalid. A relative executable path and a relative working directory can interact differently across platforms, so avoid assuming that a process will inherit the developer's terminal directory in production. A process specification is a value describing requested child behavior; it does not prove that the executable will exist or remain executable until `spawn()` actually succeeds. The real launch failure must always be handled at the spawn boundary.

## Environment and standard streams

`Environment::inherit()` requests the current parent environment; `Environment::empty()` starts from an empty environment representation. The `with(name, value)` and `without(name)` operations return `Result<Environment>` so input validation and immutable-style environment modifications stay explicit. Do not log entire inherited environments, as they may contain tokens or secrets. Configure stdin, stdout and stderr independently with `StandardInput`, `StandardOutput` and `StandardError`, choosing `inherit`, `null`, `pipe` or a file-backed form as appropriate. Stderr also supports `merge_with_stdout()` when combining both outputs into one pipe is intentional.

A pipe is a finite byte buffer; it is not an unlimited queue or a guarantee of complete text lines. A child producing enough output can block if the parent waits for its exit without draining the pipe. Capture loops should read until EOF and handle returned counts; if both stdout and stderr are separate pipes, the parent must prevent either pipe from filling indefinitely. File-backed redirection borrows the relevant `vix::files::File`, so the caller must respect the lifetime contract instead of closing or destroying a referenced file too early.

## Spawning, ownership and exit status

`spawn(ProcessSpec)` returns `Result<Process>`. Failure means the operating-system launch operation failed; success gives an owning process handle, not a promise that the child will exit with code zero. `Process::id()` returns a process identifier value, while `wait()` returns `Result<ExitStatus>` describing the observed termination. `ExitStatus::succeeded()` is true for ordinary exit code zero; `exit_code()` is optional because not all termination kinds have a conventional exit code. Treat a nonzero child status as an application-level outcome of a successfully launched and observed process, not as proof that `spawn()` returned an error.

Process ownership requires deliberate lifecycle management. Waiting can be necessary to collect termination status and avoid unmanaged child lifetimes, but a library cannot assume all subprocesses obey the parent's cancellation token. A process might run indefinitely, ignore signals or block on stdin while the parent attempts to join. Design external tool orchestration with explicit timeout policy, data limits, cleanup and diagnostics, and follow the precise supported termination API rather than inventing a forced-kill method.

## Cancellation and deadlines on waiting

The `wait(WaitOptions)` overload reports `Completion<ExitStatus>` and can accept cancellation and deadline constraints. It is crucial to understand what the cancellation targets: cancelling a *wait* does not necessarily kill the child process. An already-running program can keep working after a cancelled or timed-out wait, so the caller must still decide what to do with its stdin, output pipes and process ownership. This is the same conceptual separation described in [Standard Cancellation](/docs/standard/cancellation) and [Completion](/docs/standard/completion), applied to a concrete operating-system lifecycle.

## WASI and native portability

The Process Domain relies on native process facilities on supported Linux, macOS and Windows systems; Android availability and runtime behavior depend on its supported NDK implementation and surrounding application restrictions. In the admitted `wasm32-wasip2` implementation, process creation is unsupported rather than secretly implemented through a shell or browser facility. Never write a portable tutorial that silently calls `spawn()` as though it can create a child process in every WASI host. If the application needs isolated work there, it must use a different host-specific architecture or redesign its execution boundary explicitly.

## Worked programs

The programs use `git` as an external executable, making success dependent on the actual installed executable and its behavior. A captured version string is not portable across machines or releases and must not be fabricated as an exact expected output. The controlled-wait example is especially important because it demonstrates that cancellation of observation is not automatic cancellation of the child itself.

### Worked example: `run_command.cpp`

The parent observes a launched process and inspects the termination status. The child writes to inherited stdout/stderr, so the combined terminal transcript depends on the installed Git version.

```cpp title="examples/process/run_command.cpp"
/**
 * @file run_command.cpp
 * @brief Demonstrates starting a command and observing its exit status.
 *
 * Requires "git" to be available through PATH.
 */

#include <vix/process/ProcessDomain.hpp>

#include <iostream>

int main()
{
  using namespace vix::process;

  // Selecting an executable does not start a child process.
  auto executable = Executable::search_path("git");
  if (!executable)
  {
    std::cerr << "Invalid executable: " << executable.error().message() << '\n';
    return 1;
  }

  ProcessSpec spec(executable.take());
  auto argument = spec.add_argument("--version");
  if (!argument)
  {
    std::cerr << "Invalid argument: " << argument.error().message() << '\n';
    return 1;
  }

  // Inherited stdout and stderr make the child's output visible directly.
  spec.set_stdout(StandardOutput::inherit());
  spec.set_stderr(StandardError::inherit());

  auto started = spawn(spec);
  if (!started)
  {
    std::cerr << "Cannot start git: " << started.error().message() << '\n';
    return 1;
  }

  auto child = started.take();
  std::cout << "Started child: " << child.id().display() << '\n';

  auto finished = child.wait();
  if (!finished)
  {
    std::cerr << "Wait failed: " << finished.error().message() << '\n';
    return 1;
  }

  const auto &status = finished.value();
  if (status.exit_code())
    std::cout << "Exit code: " << *status.exit_code() << '\n';
  else
    std::cout << "Child terminated without a normal exit code.\n";

  return status.succeeded() ? 0 : 1;
}
```

```bash title="Verified native CMake fixture — from the Vix source root"
cmake -S examples -B .vix-example-build -G Ninja
cmake --build .vix-example-build --target example_process_run_command -j2
./.vix-example-build/example_process_run_command
```

```text title="Observed stdout — Linux/GCC, source snapshot"
git version 2.47.3
Started child: 1:2171
Exit code: 0
```

The executable exited with status `0` and no stderr in the Linux/GCC example-validation run using the uploaded Vix source snapshot. This confirms the CMake-backed example, not the standalone `vix run` CLI mode. The installed Git version, process ID and scheduling behavior can differ on another host.

### Worked example: `capture_output.cpp`

The child stdout and stderr streams are intentionally merged, then the pipe is drained before the parent waits for process completion. Treat output bytes and exit status as separate signals.

```cpp title="examples/process/capture_output.cpp"
/**
 * @file capture_output.cpp
 * @brief Demonstrates capturing a child process's stdout and stderr.
 *
 * Requires "git" to be available through PATH.
 */

#include <vix/process/ProcessDomain.hpp>

#include <array>
#include <cstddef>
#include <iostream>

int main()
{
  using namespace vix::process;

  auto executable = Executable::search_path("git");
  if (!executable)
  {
    std::cerr << "Invalid executable: " << executable.error().message() << '\n';
    return 1;
  }

  ProcessSpec spec(executable.take());
  auto argument = spec.add_argument("--version");
  if (!argument)
  {
    std::cerr << "Invalid argument: " << argument.error().message() << '\n';
    return 1;
  }

  // Merge stderr into stdout so the parent has only one pipe to drain.
  spec.set_stdout(StandardOutput::pipe());
  spec.set_stderr(StandardError::merge_with_stdout());

  auto started = spawn(spec);
  if (!started)
  {
    std::cerr << "Cannot start git: " << started.error().message() << '\n';
    return 1;
  }

  auto child = started.take();
  auto output = child.take_stdout();
  if (!output)
  {
    std::cerr << "Cannot take output pipe: " << output.error().message() << '\n';
    return 1;
  }

  auto reader = output.take();
  std::array<std::byte, 4096> buffer{};

  // Drain the output before waiting: a full pipe could otherwise block the child.
  while (true)
  {
    auto read = reader.read_some(buffer);
    if (!read)
    {
      std::cerr << "Pipe read failed: " << read.error().message() << '\n';
      return 1;
    }

    const auto count = read.value();
    if (count == 0)
      break; // EOF for a non-empty buffer.

    // ChildOutput returns bytes, not decoded text. Print them as-is here.
    std::cout.write(reinterpret_cast<const char *>(buffer.data()),
                    static_cast<std::streamsize>(count));
  }

  auto closed = reader.close();
  if (!closed)
  {
    std::cerr << "Pipe close failed: " << closed.error().message() << '\n';
    return 1;
  }

  auto finished = child.wait();
  if (!finished)
  {
    std::cerr << "Wait failed: " << finished.error().message() << '\n';
    return 1;
  }

  if (!finished.value().succeeded())
  {
    std::cerr << "Child did not exit successfully.\n";
    return 1;
  }

  return 0;
}
```

```bash title="Verified native CMake fixture — from the Vix source root"
cmake -S examples -B .vix-example-build -G Ninja
cmake --build .vix-example-build --target example_process_capture_output -j2
./.vix-example-build/example_process_capture_output
```

```text title="Observed stdout — Linux/GCC, source snapshot"
git version 2.47.3
```

The executable exited with status `0` and no stderr in the Linux/GCC example-validation run using the uploaded Vix source snapshot. This confirms the CMake-backed example, not the standalone `vix run` CLI mode. The installed Git version, process ID and scheduling behavior can differ on another host.

### Worked example: `controlled_wait.cpp`

The child waits on piped stdin; the parent demonstrates cancellation and deadline behavior for waiting, then must still manage the process. This is not a portable child termination API.

```cpp title="examples/process/controlled_wait.cpp"
/**
 * @file controlled_wait.cpp
 * @brief Demonstrates cancellable and deadline-bounded process waiting.
 *
 * Requires "git" to be available through PATH.
 *
 * The child runs "git hash-object --stdin" and waits for end-of-input.
 * Keeping its stdin pipe open makes it possible to observe a cancelled
 * wait and a timed-out wait without stopping the child itself.
 */

#include <vix/Duration.hpp>
#include <vix/process/ProcessDomain.hpp>

#include <iostream>

int main()
{
  using namespace vix::process;

  auto executable = Executable::search_path("git");
  if (!executable)
  {
    std::cerr << "Invalid executable: " << executable.error().message() << '\n';
    return 1;
  }

  ProcessSpec spec(executable.take());
  if (!spec.add_argument("hash-object") || !spec.add_argument("--stdin"))
  {
    std::cerr << "Could not configure command arguments.\n";
    return 1;
  }

  // The child waits for EOF. Discard its output for this demonstration.
  spec.set_stdin(StandardInput::pipe());
  spec.set_stdout(StandardOutput::null());

  auto started = spawn(spec);
  if (!started)
  {
    std::cerr << "Spawn failed: " << started.error().message() << '\n';
    return 1;
  }

  auto child = started.take();
  auto input_result = child.take_stdin();
  if (!input_result)
  {
    std::cerr << "Cannot access child stdin: " << input_result.error().message() << '\n';
    return 1;
  }
  auto input = input_result.take();

  // Cancellation stops waiting, not the child process.
  vix::CancellationSource source;
  (void)source.request_cancel();
  auto cancelled = child.wait(WaitOptions{source.token()});
  if (cancelled.status() == vix::CompletionStatus::Cancelled)
    std::cout << "First wait was cancelled.\n";
  else if (cancelled.status() == vix::CompletionStatus::Failure)
  {
    std::cerr << "Wait failed: " << cancelled.error().message() << '\n';
    return 1;
  }
  else
    std::cout << "Child finished before cancellation was observed.\n";

  // A deadline expires as Failure(wait_timed_out), not as Cancelled.
  auto bounded = child.wait(WaitOptions{
      {}, vix::Deadline::after(vix::Duration::milliseconds(100))});

  if (bounded.status() == vix::CompletionStatus::Failure)
  {
    if (bounded.error().identity() != errors::wait_timed_out)
    {
      std::cerr << "Wait failed: " << bounded.error().message() << '\n';
      return 1;
    }
    std::cout << "Second wait reached its deadline.\n";
  }
  else if (bounded.status() == vix::CompletionStatus::Cancelled)
  {
    std::cerr << "Unexpected cancellation of the bounded wait.\n";
    return 1;
  }
  else
    std::cout << "Child finished before the deadline.\n";

  // Closing stdin sends EOF so git can finish normally.
  auto closed = input.close();
  if (!closed)
  {
    std::cerr << "Cannot close child stdin: " << closed.error().message() << '\n';
    return 1;
  }

  // We can still wait after cancellation or timeout.
  auto finished = child.wait();
  if (!finished)
  {
    std::cerr << "Final wait failed: " << finished.error().message() << '\n';
    return 1;
  }

  std::cout << "Child exited; success: "
            << (finished.value().succeeded() ? "yes" : "no") << '\n';
  return finished.value().succeeded() ? 0 : 1;
}
```

```bash title="Verified native CMake fixture — from the Vix source root"
cmake -S examples -B .vix-example-build -G Ninja
cmake --build .vix-example-build --target example_process_controlled_wait -j2
./.vix-example-build/example_process_controlled_wait
```

```text title="Observed stdout — Linux/GCC, source snapshot"
First wait was cancelled.
Second wait reached its deadline.
Child exited; success: yes
```

The executable exited with status `0` and no stderr in the Linux/GCC example-validation run using the uploaded Vix source snapshot. This confirms the CMake-backed example, not the standalone `vix run` CLI mode. The installed Git version, process ID and scheduling behavior can differ on another host.

## Avoiding environment-dependent surprises

A tool may work when launched from an interactive terminal and fail when launched as a service, CI job or Android native component. Executable lookup depends on the inherited search environment, which may differ from a developer's login shell; a program that only works because `git` happens to be installed is not a self-contained deployment. An absolute executable path can remove ambiguity about discovery but creates a different configuration requirement and may not be portable across host installations. Choose the right policy for the application and document it rather than assuming `Executable::search_path()` is universally successful. Keep names, arguments, environment construction, working directory and standard streams separate so diagnostics can identify which boundary failed.

Output capture deserves similar attention. Data emitted by a child process does not become a structured error automatically; stdout is typically application output, while stderr is a separate diagnostic stream chosen by the child. A program can emit text on stderr and still exit with code zero, or emit nothing at all and exit with a nonzero code. When interpreting a subprocess, prefer a protocol or documented exit-status convention if the child provides one, rather than heuristics that search for words such as “error” in its output. Capture logs under a size budget because an untrusted child or unexpectedly verbose tool can exhaust the parent's memory if the parent accumulates all bytes without a bound.

## Designing safe parent/child shutdown

Resource shutdown often involves more than calling `wait()`. A parent may need to stop providing stdin, continue draining stdout to avoid a blocked pipe, observe cancellation of a waiting operation, and finally decide whether its application should keep waiting or use a separate termination mechanism. These events can interleave, especially when the child exits while the parent is changing its stream policy. Avoid destroying borrowed file handles before the spawn or I/O phase has completed, and do not assume that closing the parent's input pipe automatically kills the child. The correct outcome is established by explicit observation of the process status or by another supported native lifecycle contract, not by a convenient cancellation flag.

For service-grade orchestration, define what is allowed to happen after a deadline and what the caller owes the child when the wait is cancelled. For example, a build orchestrator may stop waiting for an external compiler but still need to account for files the compiler created; a backup utility may cancel observation while the child continues writing to a temporary destination. Either behavior has consequences that cannot be hidden in a return type. This is why the Process Domain preserves the separation between process identity, native execution and completion of waiting, and why the [Completion](/docs/standard/completion) and [Ownership](/docs/standard/resources-and-ownership) chapters belong alongside this Domain.

## Production process orchestration

Treat input validation, executable discovery, environment construction, spawn, stream capture, child exit and shutdown as separate phases with explicit error handling. Never confuse a failure to launch with an exit code, or a timed-out wait with proof that the child has stopped. Limit captured output, avoid sending secrets through diagnostics and drain pipes without introducing cycles of blocked producers and consumers. When a workflow requires several children, define who owns each process and when its resources become quiescent. The [CLI and build workflow](/docs/projects/building-and-running) itself operates in an environment with these constraints; the [Process API reference](/docs/reference/process) collects the exact public names.
