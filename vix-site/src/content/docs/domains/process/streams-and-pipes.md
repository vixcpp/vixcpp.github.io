# Standard streams and pipes

A new [`ProcessSpec`](/docs/reference/process/types/processspec/) inherits stdin, stdout and stderr. Each stream can instead be configured as `null`, a pipe, or a compatible open [`files::File`](/docs/reference/files/types/file/). `StandardError::merge_with_stdout()` sends stderr to the configured stdout destination. These choices are independent except for that explicit merge. They do not rewrite what the child prints or what the parent prints. File-backed policies borrow the `File` until `spawn()` duplicates its native handle; keep it open with the required access through that call. The file's offset and external sharing behavior follow the native handle, and Vix does not truncate a file merely because it is selected as stdout.

| Policy | Parent-side observation |
| --- | --- |
| `inherit()` | Child uses the corresponding inherited standard stream. The parent receives no `ChildInput` or `ChildOutput` object. |
| `null()` | Stream is connected to the platform null device. |
| `pipe()` | `Process` initially owns one parent endpoint; `take_stdin()`, `take_stdout()` or `take_stderr()` transfers it once. |
| `from_file()` / `to_file()` | The child receives a duplicate of the supplied open Files handle; the parent retains its `File`. |
| stderr `merge_with_stdout()` | Both child output streams use the stdout destination. No separate stderr pipe is created. |

## Byte-stream contract

[`ChildInput::write_some()`](/docs/reference/process/types/childinput/#write-some) and [`ChildOutput::read_some()`](/docs/reference/process/types/childoutput/#read-some) are synchronous byte transfers. A positive result may be smaller than the requested span. A zero-byte read means EOF, after all writers of that pipe are closed. A zero-length span returns zero without performing I/O; do not confuse that with EOF. `write_some()` on a pipe whose reader has closed reports [`broken_pipe`](/docs/reference/process/errors/broken_pipe/) when the provider can classify it; the POSIX provider suppresses only the SIGPIPE caused by that write, preserving a signal already pending for the caller. `close()` explicitly releases an endpoint and reports close-time errors. Repeated close after a prior successful close is a contract fault; a prior close failure is cached.

This complete example writes a line to a child, closes the input writer, drains its stdout to EOF, and waits for a successful exit. The child uses [`vix::input()`](/docs/reference/standard/functions/input/) and [`vix::print()`](/docs/reference/standard/functions/print/).

```text
process-pipe/
├── vix.toml
└── src/
    └── main.cpp
```

**vix.toml**

```toml
format = 1

[project]
name = "process-pipe"

[[targets]]
name = "process-pipe"
kind = "executable"
sources = ["src/main.cpp"]

[targets.sdk]
private = ["Process"]
```

**src/main.cpp**

```cpp
#include <array>
#include <cstddef>
#include <span>
#include <string>
#include <vix/Args.hpp>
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
        return line && vix::print(line.value()) ? 0 : 1;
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
    spec.set_stdin(vix::process::StandardInput::pipe());
    spec.set_stdout(vix::process::StandardOutput::pipe());
    auto started = vix::process::spawn(std::move(spec));
    if (!started)
    {
        return 5;
    }
    auto child = started.take();
    auto input_result = child.take_stdin();
    auto output_result = child.take_stdout();
    if (!input_result || !output_result)
    {
        (void)child.terminate();
        (void)child.wait();
        return 6;
    }
    auto input = input_result.take();
    auto output = output_result.take();
    const std::string message = "sample\n";
    std::size_t sent = 0;
    while (sent < message.size())
    {
        auto bytes = std::as_bytes(std::span(message.data() + sent, message.size() - sent));
        auto written = input.write_some(bytes);
        if (!written)
        {
            (void)child.terminate();
            (void)child.wait();
            return 7;
        }
        sent += written.value();
    }
    if (!input.close())
    {
        (void)child.terminate();
        (void)child.wait();
        return 8;
    }
    std::string received;
    std::array<std::byte, 64> buffer{};
    for (;;)
    {
        auto count = output.read_some(buffer);
        if (!count)
        {
            (void)child.terminate();
            (void)child.wait();
            return 9;
        }
        if (count.value() == 0)
        {
            break;
        }
        received.append(reinterpret_cast<const char*>(buffer.data()), count.value());
    }
    if (!output.close())
    {
        (void)child.wait();
        return 10;
    }
    auto status = child.wait();
    if (!status || !status.value().succeeded())
    {
        return 11;
    }
    if (!received.empty() && received.back() == '\n')
    {
        received.pop_back();
    }
    return vix::print(received) ? 0 : 12;
}
```

```console
$ vix build --quiet
$ vix run process-pipe --quiet --diagnostics=off
sample
```

The successful output is `sample`. Closing stdin is important for a child that reads until EOF. Pipe reads and writes are byte-oriented; a write is not guaranteed to correspond to one read. The loop handles partial writes and reads. It does not impose a general output cap: for untrusted or unbounded child output, count bytes and stop or stream them to a controlled sink under an application policy.

## Blocking and deadlock

```text
parent: wait for child exit  <--- child: write to full stdout pipe
parent: read only stdout    <--- child: write to full stderr pipe
parent: write to stdin      <--- child: wait for parent to drain stdout
```

Pipe capacity is finite. `wait()` does not drain a pipe. If a child can produce substantial data on both stdout and stderr, drain both concurrently, merge them when separation is unnecessary, or redirect one to a suitable file. When sending substantial stdin while collecting output, arrange independent progress for writing and reading and close the input writer when done. Keeping an extra writer open can prevent EOF. These are application-level communication responsibilities; the Process Domain does not provide a deadlock-proof `communicate()` or full-output collector. A timed wait can stop the parent's wait but does not unblock or terminate the child.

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
