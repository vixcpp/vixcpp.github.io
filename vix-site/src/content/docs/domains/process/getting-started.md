## Getting started {#getting-started}

Process launches a native program and lets the parent observe its outcome. The first example uses Git, which must be installed and available on `PATH` on Linux, macOS or Windows. Check that `git --version` works in your terminal before running the program.

Save this complete program as `main.cpp` and run it with [direct source execution](/docs/toolchain/commands/run/).

**main.cpp**

```cpp
#include <utility>
#include <vix/Print.hpp>
#include <vix/process/ProcessDomain.hpp>

int main()
{
    auto executable = vix::process::Executable::search_path("git");
    if (!executable)
    {
        return 1;
    }
    vix::process::ProcessSpec spec(executable.take());
    if (!spec.add_argument("--version"))
    {
        return 2;
    }
    auto started = vix::process::spawn(std::move(spec));
    if (!started)
    {
        return 3;
    }
    auto child = started.take();
    auto status = child.wait();
    if (!status)
    {
        return 4;
    }
    return vix::print("Git succeeded:", status.value().succeeded()) ? 0 : 5;
}
```

```console
$ vix main.cpp
git version 2.43.0
Git succeeded: true
```

This is the observed output on the Linux test host; your Git version may differ. The child inherits stdout, so Git prints its own version. The parent prints the result after [`wait()`](/docs/reference/process/types/process/#wait) returns. [`Executable::search_path()`](/docs/reference/process/types/executable/#search-path) stores the name; [`ProcessSpec::add_argument()`](/docs/reference/process/types/processspec/#add-argument) stores `--version`; [`spawn()`](/docs/reference/process/functions/spawn/) resolves and starts the child. A successful launch and a successful child exit are separate results. The program returns a nonzero code if selection, configuration, launch, waiting or printing fails.

### Two executable targets {#getting-started--two-executable-targets}

For a child controlled by your own project, create this native project. The parent receives the child executable's actual path as a program argument; it does not guess a path from `argv[0]` or assume that build contexts have a fixed directory name.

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
#include <utility>
#include <vix/Args.hpp>
#include <vix/Print.hpp>
#include <vix/files/Path.hpp>
#include <vix/process/ProcessDomain.hpp>

int main(int argc, char** argv)
{
    auto arguments = vix::args(argc, argv);
    if (arguments.size() != 1)
    {
        return 1;
    }
    auto path = vix::files::Path::from_utf8(arguments[0]);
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
    if (!spec.add_argument("two words"))
    {
        return 4;
    }
    auto started = vix::process::spawn(std::move(spec));
    if (!started)
    {
        return 5;
    }
    auto child = started.take();
    auto status = child.wait();
    if (!status)
    {
        return 6;
    }
    return vix::print("Child succeeded:", status.value().succeeded()) ? 0 : 7;
}
```

Only `parent` uses the Process API, so its target selects the `Process` SDK component. [`vix.toml`](/docs/toolchain/manifests/vix-toml/#field-targets-sdk) records both targets; the child uses the Standard through the installed SDK. The `Process` component brings its public Standard and Files dependencies.

On Linux and macOS, build both targets with [`vix build`](/docs/toolchain/commands/build/), locate the freshly built child artifact, and pass its path after `--` to [`vix run`](/docs/toolchain/commands/run/):

```bash
vix build
child=$(find .vix/build -type f -path '*/backend/child' -print -quit)
vix run parent -- "$child"
```

The verified program output on Linux x86-64 was:

```console
$ vix run parent -- "$child"
Child received: two words
Child succeeded: true
```

Build progress is variable and may appear separately. In a fresh project, the native artifact is under `.vix/build/<context>/backend/`; the context name depends on configuration. The child is selected explicitly, and `"two words"` arrives as one argument. On Windows PowerShell, use the platform executable extension and PowerShell path lookup:

```powershell
vix build
$child = (Get-ChildItem .vix/build -Recurse -Filter child.exe | Select-Object -First 1).FullName
vix run parent -- $child
```

The Windows procedure follows the published target and CLI conventions; this example's runtime output was verified on Linux only. If several build contexts are present, select the intended child artifact explicitly. A child may exit before the parent calls `wait()`; the returned [`ExitStatus`](/docs/reference/process/types/exitstatus/) still distinguishes its outcome. For pipe communication, continue with [standard streams and pipes](/docs/domains/process/#streams-and-pipes).

Omitting the SDK component from the parent target can produce [`error[L1001]`](/docs/diagnostics/L1001/) during linking. That Toolchain diagnostic is separate from a Process [`Error`](/docs/reference/standard/types/error/) returned at runtime.

### Source code {#getting-started--source-code}

- [Process.hpp: process handle, waiting, termination and pipe transfer](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp: Linux, macOS and Android provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp: Windows provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

### Related documentation {#getting-started--related-documentation}

- [Process overview](/docs/domains/process/)
- [Process API reference](/docs/reference/process/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Files Domain](/docs/domains/files/)
- [Platform support](/docs/domains/process/#platform-security)
