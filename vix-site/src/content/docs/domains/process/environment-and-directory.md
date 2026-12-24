## Environment and working directory {#environment-and-directory}

[`Environment::inherit()`](/docs/reference/process/types/environment/#inherit) starts from the parent's environment captured when the child is prepared for `spawn()`. [`Environment::empty()`](/docs/reference/process/types/environment/#empty) starts with no inherited variables. [`with(name, value)`](/docs/reference/process/types/environment/#with) and [`without(name)`](/docs/reference/process/types/environment/#without) return new configurations; they do not mutate the original or the parent process. Invalid UTF-8, embedded NUL, an empty name or `=` in a name is rejected. Empty values are valid. POSIX name matching is case-sensitive; Windows matching is case-insensitive. An empty environment also removes inherited `PATH`, so name-based executable lookup requires an explicit usable `PATH`.

[`set_working_directory()`](/docs/reference/process/types/processspec/#set-working-directory) stores a nonempty Files path. The provider checks and applies it during `spawn()`, not when the setter returns. A relative directory is resolved from the parent's launch context; once the child starts, its own relative file opens use its configured working directory. The parent working directory is not changed. The executable's containing directory does not become the child working directory by default.

For a previously constructed `ProcessSpec`, the two settings can be applied independently. This fragment replaces the child's environment with one variable; it leaves the parent environment unchanged:

```cpp
auto environment = vix::process::Environment::empty().with("MESSAGE", "sample");
if (!environment)
{
    return;
}
spec.set_environment(environment.take());

auto directory = vix::files::Path::from_utf8("work-area");
if (!directory)
{
    return;
}
auto configured = spec.set_working_directory(directory.take());
if (!configured)
{
    return;
}
```

The directory must exist when `spawn()` applies it. A successful setter only stores the requested path; it is not a probe of the child launch environment.

Build this native project with [`vix build`](/docs/toolchain/commands/build/) and launch it with [`vix run`](/docs/toolchain/commands/run/). Its [`vix.toml`](/docs/toolchain/manifests/vix-toml/) selects the Process SDK component. The program below uses a second copy of itself to demonstrate two argument boundaries, a controlled environment, a child working directory and a piped stdout. It creates only the local `work-area` directory. The child's `std::getenv` and `std::filesystem` calls are ordinary C++ facilities used to inspect what it received.

```text
process-io/
├── vix.toml
└── src/
    └── main.cpp
```

**vix.toml**

```toml
format = 1

[project]
name = "process-io"

[[targets]]
name = "process-io"
kind = "executable"
sources = ["src/main.cpp"]

[targets.sdk]
private = ["Process"]
```

**src/main.cpp**

```cpp
#include <array>
#include <cstddef>
#include <cstdlib>
#include <filesystem>
#include <span>
#include <string>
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
        const char* message = std::getenv("MESSAGE");
        if (arguments.size() != 3 || message == nullptr)
        {
            return 1;
        }
        std::string line = "arg0=[" + std::string(arguments[1]) + "] arg1=[" +
            std::string(arguments[2]) + "] env=" + message + " cwd=" +
            std::filesystem::current_path().filename().string();
        return vix::print(line) ? 0 : 2;
    }

    std::filesystem::create_directories("work-area");
    auto executable_path = std::filesystem::absolute(argv[0]).string();
    auto path = vix::files::Path::from_utf8(executable_path);
    if (!path)
    {
        return 3;
    }
    auto executable = vix::process::Executable::path(path.take());
    if (!executable)
    {
        return 4;
    }
    vix::process::ProcessSpec spec(executable.take());
    if (!spec.add_argument("--child") || !spec.add_argument("two words") ||
        !spec.add_argument(""))
    {
        return 5;
    }
    auto environment = vix::process::Environment::empty().with("MESSAGE", "sample");
    if (!environment)
    {
        return 6;
    }
    spec.set_environment(environment.take());
    auto directory = vix::files::Path::from_utf8("work-area");
    if (!directory || !spec.set_working_directory(directory.take()))
    {
        return 7;
    }
    spec.set_stdout(vix::process::StandardOutput::pipe());
    auto started = vix::process::spawn(std::move(spec));
    if (!started)
    {
        return 8;
    }
    auto child = started.take();
    auto received = child.take_stdout();
    if (!received)
    {
        (void)child.terminate();
        (void)child.wait();
        return 9;
    }
    auto output = received.take();
    std::string text;
    std::array<std::byte, 128> bytes{};
    for (;;)
    {
        auto read = output.read_some(bytes);
        if (!read)
        {
            (void)child.terminate();
            (void)child.wait();
            return 10;
        }
        if (read.value() == 0)
        {
            break;
        }
        text.append(reinterpret_cast<const char*>(bytes.data()), read.value());
    }
    if (!output.close())
    {
        (void)child.wait();
        return 11;
    }
    auto status = child.wait();
    if (!status || !status.value().succeeded())
    {
        return 12;
    }
    if (!text.empty() && text.back() == '\n')
    {
        text.pop_back();
    }
    return vix::print(text) ? 0 : 13;
}
```

```console
$ vix build --quiet
$ vix run process-io --quiet --diagnostics=off
arg0=[two words] arg1=[] env=sample cwd=work-area
```

The parent reads until EOF and then waits. The single small output is bounded by the example, so one pipe suffices. `Process::take_stdout()` transfers the parent read end once; `read_some()` returns bytes, not a text record. The example converts those known UTF-8 bytes to text and removes the child's newline before printing. General binary output needs byte-oriented handling and an application-defined size limit.

The example uses `std::filesystem::absolute(argv[0]).string()` to relaunch itself after changing the child's directory. That path conversion was validated on Linux x86-64. Other platforms may need a platform-appropriate UTF-8 executable-path conversion. Environment variables can carry secrets; use inheritance deliberately and avoid printing sensitive values.

### Source code {#environment-and-directory--source-code}

- [Process.hpp: process handle, waiting, termination and pipe transfer](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp: Linux, macOS and Android provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp: Windows provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

### Related documentation {#environment-and-directory--related-documentation}

- [Process overview](/docs/domains/process/)
- [Process API reference](/docs/reference/process/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Files Domain](/docs/domains/files/)
- [Platform support](/docs/domains/process/#platform-security)
