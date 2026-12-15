# Getting started

This example runs a second copy of its own executable with a `--child` argument. That keeps the program being launched under the project's control and avoids depending on a particular shell utility. The child inherits the parent's standard streams by default, so both lines appear in the same terminal.

Save the program as `main.cpp` in an empty working directory:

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
        return vix::print("Hello from child") ? 0 : 1;
    }

    auto path = vix::files::Path::from_utf8(argv[0]);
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
    auto started = vix::process::spawn(std::move(spec));
    if (!started)
    {
        return 5;
    }
    auto child = started.take();
    auto observed = child.wait();
    if (!observed)
    {
        return 6;
    }
    return vix::print("child succeeded:", observed.value().succeeded()) ? 0 : 7;
}
```

```console
$ vix main.cpp
Hello from child
child succeeded: true
```

The installed CLI supplies the Process SDK component during direct source execution. The command exited with status 0 on Linux x86-64 and printed the two program lines shown; an uncached run may also print compilation progress to stderr. A native project instead selects `Process` through [`[targets.sdk]`](/docs/toolchain/manifests/vix-toml/#field-targets-sdk), as the two-target example below shows.

`Executable::path()` accepts a nonempty [`files::Path`](/docs/reference/files/types/path/) but does not check the filesystem. `ProcessSpec` owns its argument strings. `spawn()` confirms the native launch operation; the child can still fail afterward. `wait()` blocks until termination and returns an [`ExitStatus`](/docs/reference/process/types/exitstatus/). The final `succeeded()` check is a child-outcome decision separate from a successful wait. A child may finish before `spawn()` returns; the handle still permits observation.

The example uses `argv[0]` because it relaunches the running project executable. Programs receiving an untrusted executable path should validate and select that path under their own policy. The source and transcript were tested with the installed CLI; other platform argument encodings need their provider-specific checks.

## Two executable targets

A parent and child can also be separate programs. This native project builds both targets. The parent finds `child` next to its own executable, passes one argument containing a space, then waits for the child's exit. The child prints the argument it actually received.

```text
process-pair/
├── vix.toml
└── src/
    ├── child.cpp
    └── parent.cpp
```

**vix.toml**

```toml
format = 1

[project]
name = "process-pair"

[[targets]]
name = "child"
kind = "executable"
sources = ["src/child.cpp"]

[[targets]]
name = "parent"
kind = "executable"
sources = ["src/parent.cpp"]

[targets.sdk]
private = ["Process"]
```

**src/child.cpp**

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>

int main(int argc, char** argv)
{
    auto arguments = vix::args(argc, argv);
    if (arguments.size() != 1)
    {
        return 1;
    }
    return vix::print("Child received:", arguments[0]) ? 0 : 2;
}
```

**src/parent.cpp**

```cpp
#include <filesystem>
#include <utility>
#include <vix/Print.hpp>
#include <vix/files/Path.hpp>
#include <vix/process/ProcessDomain.hpp>

int main(int argc, char** argv)
{
    auto sibling = std::filesystem::path(argv[0]).parent_path() / "child";
    auto path = vix::files::Path::from_utf8(sibling.string());
    if (!path)
    {
        return 1;
    }
    auto executable = vix::process::Executable::path(path.take());
    if (!executable)
    {
        return 2;
    }
    vix::process::ProcessSpec spec(executable.take());
    if (!spec.add_argument("two words"))
    {
        return 3;
    }
    auto started = vix::process::spawn(std::move(spec));
    if (!started)
    {
        return 4;
    }
    auto child = started.take();
    auto status = child.wait();
    if (!status)
    {
        return 5;
    }
    return vix::print("Child succeeded:", status.value().succeeded()) ? 0 : 6;
}
```

```console
$ vix build --quiet
$ vix run parent --quiet --diagnostics=off
Child received: two words
Child succeeded: true
```

The `Process` SDK component is linked only to `parent`, which uses the Process API. `vix build` constructs both executable targets. The example assumes the native build places these target executables together, as it did in the tested CLI. If a target is moved or packaged separately, select its actual path explicitly. The child and parent share the terminal because stdin, stdout and stderr inherit by default. A successful `spawn()` means the operating system accepted launch; the separate `wait()` and `succeeded()` checks establish the observed result.

Omitting the `Process` SDK declaration from the parent target while calling this API can produce [`error[L1001]`](/docs/diagnostics/L1001/) for an unresolved Vix symbol at link time. Including a header does not add the required native libraries to a project target. This Toolchain diagnostic is distinct from an `Error` returned by `spawn()` at runtime.

## Source code

- [Process.hpp: process handle, waiting, termination and pipe transfer](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp: Linux, macOS and Android provider](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp: Windows provider](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process overview](/docs/domains/process/)
- [Process API reference](/docs/reference/process/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Files Domain](/docs/domains/files/)
- [Platform support](/docs/domains/process/platform-security/)
