## Troubleshooting {#troubleshooting}

A Process failure is generally a failed [`Result`](/docs/reference/standard/types/result/) or [`Completion`](/docs/reference/standard/types/completion/) carrying an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) in the `vix.process` domain. Child stdout and stderr are separate data from Vix errors, and child exit codes follow that child's own contract. The [error reference](/docs/reference/process/errors/) lists all 20 identities and their emission sites. No Toolchain diagnostic code is implied by one of these runtime errors.

| Symptom | Likely boundary | Correction |
| --- | --- | --- |
| Name accepted by `search_path()` but launch fails | Validation checks syntax; resolution occurs at `spawn()` with the effective child `PATH`. | Inspect the child environment and choose a known executable path or corrected `PATH`. |
| A relative `PATH` entry fails with a relative child directory on POSIX | The current provider can resolve the candidate relative to a different directory from the one used at launch. | Use an absolute child directory or absolute executable path. |
| A path exists but cannot execute | Permissions, format, runtime loader or working directory can fail during launch or just after it. | Check the platform's executable requirements and inspect `spawn()` error versus a later nonzero child status. |
| Arguments appear grouped or expanded | An explicit shell or a child-specific parser may interpret strings; direct POSIX launch preserves `argv` boundaries. | Pass one value per `add_argument()` and avoid a shell unless its features are required. |
| Child writes but parent waits forever | A pipe may be full; `wait()` does not drain it. | Drain output while the child runs, including stderr, or merge/redirect it. |
| Reader never sees EOF | Some writer endpoint is still open, or the child awaits further input. | Close the parent's input writer after sending the protocol's final bytes. |
| Wait times out but child remains | Deadline controls only that wait. | Decide whether to keep waiting or call `terminate()` then `wait()` to confirm. |
| Large output consumes memory | `read_some()` has no collection cap; the application's accumulation grows. | Stream or impose a byte limit. |
| A descendant remains after termination | `terminate()` targets one managed child. | Use an application-specific hierarchy policy; no Vix process-tree API is exposed. |

### Check a Process error {#troubleshooting--check-a-process-error}

Match an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) before deciding how to recover. The same native condition need not map to the same Process identity on every provider; consult the linked identity and inspect the error context where available.

| Identity or symptom | What to verify | Practical response |
| --- | --- | --- |
| [`executable_not_found`](/docs/reference/process/errors/executable_not_found/) or [`not_executable`](/docs/reference/process/errors/not_executable/) | Selected path, effective child `PATH`, file format and execute permission. | Select an installed executable with a trusted path; do not retry the same invalid selection indefinitely. |
| [`access_denied`](/docs/reference/process/errors/access_denied/) | Native permissions on executable, working directory and configured files. | Correct the permission or choose a resource the child may access. |
| [`invalid_argument`](/docs/reference/process/errors/invalid_argument/) or [`invalid_environment`](/docs/reference/process/errors/invalid_environment/) | UTF-8, embedded NUL, variable name and per-platform conversion. | Correct the configuration before another launch. |
| [`invalid_working_directory`](/docs/reference/process/errors/invalid_working_directory/) | Existence and accessibility of the selected child directory. | Pass an accessible directory; a successful setter did not validate it. |
| [`invalid_stdio`](/docs/reference/process/errors/invalid_stdio/) | Open state and access mode of a borrowed Files handle. | Keep a compatible `files::File` open through `spawn()`. |
| [`stdio_not_piped`](/docs/reference/process/errors/stdio_not_piped/) or [`pipe_already_transferred`](/docs/reference/process/errors/pipe_already_transferred/) | Stream policy and previous `take_*()` calls. | Request a pipe in the spec and transfer each endpoint once. |
| [`broken_pipe`](/docs/reference/process/errors/broken_pipe/) or [`pipe_read_failed`](/docs/reference/process/errors/pipe_read_failed/) | Whether the peer closed its endpoint and whether the child exited. | Treat partial data according to the application protocol; close owned endpoints and observe the child. |
| [`wait_timed_out`](/docs/reference/process/errors/wait_timed_out/) | Whether the deadline applied to the wait rather than the child. | Wait again, or request termination and then observe exit. |
| [`wait_failed`](/docs/reference/process/errors/wait_failed/) or [`observation_lost`](/docs/reference/process/errors/observation_lost/) | Whether the parent can still observe the managed child. | Preserve diagnostic context; do not infer the child’s exit code. |
| [`termination_failed`](/docs/reference/process/errors/termination_failed/) or [`already_exited`](/docs/reference/process/errors/already_exited/) | Whether the child was already observed as exited, or native termination failed. | Reconcile with `wait()` when possible; a termination request is not an observed exit. |
| [`resource_exhausted`](/docs/reference/process/errors/resource_exhausted/) | Open handles, pipes, number of children and host limits. | Release owned resources and reduce concurrent launches. |
| A missing `Process` SDK component or unresolved Vix symbol | The target’s `vix.toml` SDK selection and [`L1001`](/docs/diagnostics/L1001/) details. | Add the required component to the target, then rebuild; this is a Toolchain failure, not a Process error identity. |

Run the following complete example with [direct source execution](/docs/toolchain/commands/run/). It reproduces input validation, missing executable, a non-piped stream and a termination request after observed exit. It checks identities rather than matching error messages. The relative missing name is a deliberately absent local example path.

**main.cpp**

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>
#include <vix/files/Path.hpp>
#include <vix/process/ProcessDomain.hpp>
#include <utility>

int main(int argc, char** argv)
{
    auto arguments = vix::args(argc, argv);
    if (!arguments.empty() && arguments[0] == "--child")
    {
        return 0;
    }
    using namespace vix::process;
    auto invalid = Executable::search_path("bad/name");
    bool bad_name = !invalid && invalid.error().identity() == errors::invalid_argument;

    auto missing_path = vix::files::Path::from_utf8("definitely-not-a-process-example-program");
    if (!missing_path)
    {
        return 1;
    }
    auto missing_executable = Executable::path(missing_path.take());
    if (!missing_executable)
    {
        return 2;
    }
    ProcessSpec missing_spec(missing_executable.take());
    auto missing = spawn(std::move(missing_spec));
    bool not_found = !missing && missing.error().identity() == errors::executable_not_found;

    auto self_path = vix::files::Path::from_utf8(argv[0]);
    if (!self_path)
    {
        return 3;
    }
    auto executable = Executable::path(self_path.take());
    if (!executable)
    {
        return 4;
    }
    ProcessSpec spec(executable.take());
    if (!spec.add_argument("--child"))
    {
        return 5;
    }
    auto started = spawn(std::move(spec));
    if (!started)
    {
        return 5;
    }
    auto child = started.take();
    auto output = child.take_stdout();
    bool no_pipe = !output && output.error().identity() == errors::stdio_not_piped;
    auto status = child.wait();
    if (!status)
    {
        return 6;
    }
    auto terminated = child.terminate();
    bool already_exited = !terminated && terminated.error().identity() == errors::already_exited;
    return vix::print(bad_name, not_found, no_pipe, already_exited) ? 0 : 7;
}
```

```console
$ vix main.cpp
true true true true
```

The four `true` values correspond to [`invalid_argument`](/docs/reference/process/errors/invalid_argument/), [`executable_not_found`](/docs/reference/process/errors/executable_not_found/), [`stdio_not_piped`](/docs/reference/process/errors/stdio_not_piped/) and [`already_exited`](/docs/reference/process/errors/already_exited/). The exact message text, OS error number and process ID can vary; the example prints only the checked identities. The program exits zero after its child has been waited on.

An OS can fail process creation because of permissions or resource limits even with a valid spec. A program can fail after launch because its runtime dependencies are unavailable. Tests that repeatedly pass do not establish that all child and parent scheduling interleavings are safe. Separate the launch, communication, waiting and child-outcome decisions in error handling.

### Source code {#troubleshooting--source-code}

- [Process.hpp: process handle, waiting, termination and pipe transfer](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp: Linux, macOS and Android provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp: Windows provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

### Related documentation {#troubleshooting--related-documentation}

- [Process overview](/docs/domains/process/)
- [Process API reference](/docs/reference/process/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Files Domain](/docs/domains/files/)
- [Platform support](/docs/domains/process/#platform-security)
