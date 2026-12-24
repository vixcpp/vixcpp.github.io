## Cancellation and deadlines {#cancellation-and-deadlines}

[`WaitOptions`](/docs/reference/process/types/waitoptions/) applies a Standard [`CancellationToken`](/docs/reference/standard/types/cancellationtoken/) or optional monotonic [`Deadline`](/docs/reference/standard/types/deadline/) to **one waiting operation**. Neither option is a child execution-time limit. They do not cancel a pipe read or write, interrupt a blocked child, send a signal, or close the process handle.

| Event observed while the child is still running | `wait(WaitOptions)` outcome | Child afterward |
| --- | --- | --- |
| Token requested | `CompletionStatus::Cancelled` | Continues until it exits or is explicitly terminated. |
| Deadline reached | `CompletionStatus::Failure` with [`wait_timed_out`](/docs/reference/process/errors/wait_timed_out/) | Continues until it exits or is explicitly terminated. |
| Neither | Wait continues and blocks its caller. | Continues normally. |

The provider checks for observed termination before cancellation and expiry in each loop. A race can therefore yield a successful completion even if a request was also recorded. Repeating the wait with fresh options is valid; a successful status is cached. An already expired deadline is not necessarily a timeout if the child's exit can be observed first. No exact wake-up time is guaranteed.

Build this native project with [`vix build`](/docs/toolchain/commands/build/) and run it with [`vix run`](/docs/toolchain/commands/run/). The following program keeps a child blocked on piped stdin. The parent either requests cancellation before waiting or sets a short deadline. After either wait stops, the parent explicitly terminates and observes the child. The child uses Vix Standard input; the parent retains its pipe writer until after the constrained wait.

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
#include <optional>
#include <vix/Args.hpp>
#include <vix/Cancellation.hpp>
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
    bool cancel_wait = !arguments.empty() && arguments[0] == "--cancel";
    vix::CancellationSource cancellation;
    if (cancel_wait)
    {
        (void)cancellation.request_cancel();
    }
    auto observed = child.wait(vix::process::WaitOptions{
        cancellation.token(),
        cancel_wait ? std::nullopt : std::optional<vix::Deadline>{
            vix::Deadline::after(vix::Duration::milliseconds(30))}});
    bool expected = cancel_wait
        ? observed.status() == vix::CompletionStatus::Cancelled
        : observed.status() == vix::CompletionStatus::Failure &&
            observed.error().identity() == vix::process::errors::wait_timed_out;
    if (!expected)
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
    return vix::print(cancel_wait ? "wait cancelled; termination observed"
                                  : "wait timed out; termination observed") ? 0 : 8;
}
```

```console
$ vix build --quiet
$ vix run process-wait --quiet
wait timed out; termination observed
$ vix run process-wait --quiet -- --cancel
wait cancelled; termination observed
```

On the tested Linux host, the build and both runs exited zero. The transcript reports the parent’s verified conditions rather than a numeric process ID or timing. In the second run, [`CancellationSource::request_cancel()`](/docs/reference/standard/types/cancellationsource/#request-cancel) is called before the wait; a separate thread could also request it during the wait. `terminate()` then requests forced termination, and an unbounded `wait()` confirms exit. If the child could exit independently, a constrained wait could legitimately observe success instead; do not use a guessed delay as a synchronization proof.

A `CancellationSource` can request cancellation of a wait from another thread. The request has no authority over the child itself. The caller must retain the `Process`, decide whether to wait again or terminate it, and maintain the lifetime of pipe endpoints independently. Cancelling a wait does not undo any side effects already performed by the child.

### Source code {#cancellation-and-deadlines--source-code}

- [Process.hpp: process handle, waiting, termination and pipe transfer](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp: Linux, macOS and Android provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp: Windows provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

### Related documentation {#cancellation-and-deadlines--related-documentation}

- [Process overview](/docs/domains/process/)
- [Process API reference](/docs/reference/process/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Files Domain](/docs/domains/files/)
- [Platform support](/docs/domains/process/#platform-security)
