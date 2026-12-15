# Troubleshooting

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

The following complete example reproduces input validation, missing executable, a non-piped stream and a termination request after observed exit. It checks identities rather than matching error messages. The relative missing name is a deliberately absent local example path.

```text
process-fail/
├── vix.toml
└── src/
    └── main.cpp
```

**vix.toml**

```toml
format = 1

[project]
name = "process-fail"

[[targets]]
name = "process-fail"
kind = "executable"
sources = ["src/main.cpp"]

[targets.sdk]
private = ["Process"]
```

**src/main.cpp**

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
$ vix build --quiet
$ vix run process-fail --quiet --diagnostics=off
true true true true
```

The four `true` values correspond to [`invalid_argument`](/docs/reference/process/errors/invalid_argument/), [`executable_not_found`](/docs/reference/process/errors/executable_not_found/), [`stdio_not_piped`](/docs/reference/process/errors/stdio_not_piped/) and [`already_exited`](/docs/reference/process/errors/already_exited/). The exact message text, OS error number and process ID can vary; the example prints only the checked identities. The program exits zero after its child has been waited on.

An OS can fail process creation because of permissions or resource limits even with a valid spec. A program can fail after launch because its runtime dependencies are unavailable. Tests that repeatedly pass do not establish that all child and parent scheduling interleavings are safe. Separate the launch, communication, waiting and child-outcome decisions in error handling.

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
