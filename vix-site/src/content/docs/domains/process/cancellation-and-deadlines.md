# Cancellation and deadlines

[`WaitOptions`](/docs/reference/process/types/waitoptions/) applies a Standard [`CancellationToken`](/docs/reference/standard/types/cancellationtoken/) or optional monotonic [`Deadline`](/docs/reference/standard/types/deadline/) to **one waiting operation**. Neither option is a child execution-time limit. They do not cancel a pipe read or write, interrupt a blocked child, send a signal, or close the process handle.

| Event observed while the child is still running | `wait(WaitOptions)` outcome | Child afterward |
| --- | --- | --- |
| Token requested | `CompletionStatus::Cancelled` | Continues until it exits or is explicitly terminated. |
| Deadline reached | `CompletionStatus::Failure` with [`wait_timed_out`](/docs/reference/process/errors/wait_timed_out/) | Continues until it exits or is explicitly terminated. |
| Neither | Wait continues and blocks its caller. | Continues normally. |

The provider checks for observed termination before cancellation and expiry in each loop. A race can therefore yield a successful completion even if a request was also recorded. Repeating the wait with fresh options is valid; a successful status is cached. An already expired deadline is not necessarily a timeout if the child's exit can be observed first. No exact wake-up time is guaranteed.

The following program keeps a child blocked on piped stdin, lets the parent wait until its deadline, then explicitly terminates and waits for the child. The child uses Vix Standard input; the parent never closes its pipe writer before the deadline.

```text
process-wait/
├── vix.toml
└── src/
    └── main.cpp
```

**vix.toml**

```toml
format = 1

[project]
name = "process-wait"

[[targets]]
name = "process-wait"
kind = "executable"
sources = ["src/main.cpp"]

[targets.sdk]
private = ["Process"]
```

**src/main.cpp**

```cpp
#include <filesystem>
#include <vix/Args.hpp>
#include <vix/Deadline.hpp>
#include <vix/Duration.hpp>
#include <vix/Input.hpp>
#include <vix/Print.hpp>
#include <vix/files/Path.hpp>
#include <vix/process/ProcessDomain.hpp>
#include <utility>

int main(int argc, char** argv)
{
    auto arguments = vix::args(argc, argv);
    if (!arguments.empty() && arguments[0] == "--child")
    {
        auto line = vix::input();
        return line ? 0 : 1;
    }
    auto path = vix::files::Path::from_utf8(std::filesystem::absolute(argv[0]).string());
    if (!path)
    {
        return 2;
    }
    auto executable = vix::process::Executable::path(path.take());
    if (!executable)
    {
        return 3;
    }
    vix::process::ProcessSpec spec(executable.take());
    if (!spec.add_argument("--child"))
    {
        return 4;
    }
    spec.set_stdin(vix::process::StandardInput::pipe());
    auto started = vix::process::spawn(std::move(spec));
    if (!started)
    {
        return 5;
    }
    auto child = started.take();
    auto observed = child.wait(vix::process::WaitOptions{
        {}, vix::Deadline::after(vix::Duration::milliseconds(30))});
    bool timed_out = observed.status() == vix::CompletionStatus::Failure &&
        observed.error().identity() == vix::process::errors::wait_timed_out;
    if (!timed_out)
    {
        (void)child.terminate();
        (void)child.wait();
        return 6;
    }
    auto stopped = child.terminate();
    auto final_status = child.wait();
    if (!stopped || !final_status)
    {
        return 7;
    }
    return vix::print("wait timed out; termination observed") ? 0 : 8;
}
```

```console
$ vix build --quiet
$ vix run process-wait --quiet --diagnostics=off
wait timed out; termination observed
```

On the tested host, both commands exited zero. The transcript reports the parent's verified conditions rather than a numeric process ID or timing. The child was still waiting when the deadline fired. `terminate()` requested forced termination, and the final unbounded `wait()` confirmed exit. If the child could exit independently, the initial wait could legitimately observe success instead; do not use a guessed delay as a synchronization proof.

A `CancellationSource` can request cancellation of a wait from another thread. The request has no authority over the child itself. The caller must retain the `Process`, decide whether to wait again or terminate it, and maintain the lifetime of pipe endpoints independently. Cancelling a wait does not undo any side effects already performed by the child.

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
