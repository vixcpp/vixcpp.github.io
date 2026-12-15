# Process

The Process Domain starts a native executable with structured arguments and explicit standard streams. Include `<vix/process/ProcessDomain.hpp>` for its public surface. `Executable::path()` selects a filesystem path; `Executable::search_path()` selects a name resolved through the configured `PATH` at spawn time. Constructing a valid `Executable` does not prove that a program exists or can be launched.

## Configure and start a child

`ProcessSpec` owns an `Executable`, a sequence of arguments, environment policy, an optional working directory, and stdin, stdout, and stderr policies. `add_argument()` adds one token without shell evaluation. `Environment::inherit()` or `empty()` establishes the base environment; `with()` and `without()` derive adjusted values. The standard streams can inherit, be null, use pipes, or use configured files. `StandardError::merge_with_stdout()` explicitly combines output channels.

```cpp
#include <vix/process/ProcessDomain.hpp>

int main()
{
    using namespace vix::process;
    auto executable = Executable::search_path("git");
    if (!executable)
    {
        return 1;
    }
    ProcessSpec spec(executable.take());
    if (!spec.add_argument("--version"))
    {
        return 2;
    }
    auto started = spawn(spec);
    if (!started)
    {
        return 3;
    }
    auto child = started.take();
    auto observed = child.wait();
    return observed && observed.value().succeeded() ? 0 : 4;
}
```

`spawn()` returns a move-only `Process`. Its `id()` is a Vix.cpp-managed identity, not a native handle. `take_stdin()`, `take_stdout()`, and `take_stderr()` transfer owned pipe endpoints when those streams were configured as pipes. `ChildInput::write_some()` and `ChildOutput::read_some()` may transfer fewer bytes than requested; handle the returned count and close endpoints explicitly when completion matters. If output is piped, drain it while the child runs to avoid a child blocking on a full pipe.

## Waiting, cancellation, and termination

`wait()` blocks for an `ExitStatus`; a child exiting nonzero is still a successful *observation* of process termination. Check `ExitStatus::succeeded()`, `kind()`, and optional `exit_code()` to decide what the application should do. Repeated waits return the stored observed status. `wait(WaitOptions)` adds a cancellation token and optional deadline, returning `Completion<ExitStatus>`. An expired waiting deadline is a failure, distinct from cancellation. Neither condition automatically terminates the child; call `terminate()` when that policy is intended, then observe the result.

Destroying a `Process` closes its remaining owned pipe endpoints and releases control resources but does not terminate the child. A caller that needs a child to have finished must wait. Working-directory and environment overrides apply only to the child. Native process creation is not available on every target; consult the current [platform qualification](/docs/platforms/) rather than assuming that a WASI application can spawn host programs.
