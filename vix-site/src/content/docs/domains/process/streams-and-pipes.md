## Standard streams and pipes {#streams-and-pipes}

A new [`ProcessSpec`](/docs/reference/process/types/processspec/) inherits stdin, stdout and stderr. Each stream can instead be configured as `null`, a pipe, or a compatible open [`files::File`](/docs/reference/files/types/file/). `StandardError::merge_with_stdout()` sends stderr to the configured stdout destination. These choices are independent except for that explicit merge. They do not rewrite what the child prints or what the parent prints. File-backed policies borrow the `File` until `spawn()` duplicates its native handle; keep it open with the required access through that call. The file's offset and external sharing behavior follow the native handle, and Vix does not truncate a file merely because it is selected as stdout.

| Policy | Parent-side observation |
| --- | --- |
| `inherit()` | Child uses the corresponding inherited standard stream. The parent receives no `ChildInput` or `ChildOutput` object. |
| `null()` | Stream is connected to the platform null device. |
| `pipe()` | `Process` initially owns one parent endpoint; `take_stdin()`, `take_stdout()` or `take_stderr()` transfers it once. |
| `from_file()` / `to_file()` | The child receives a duplicate of the supplied open Files handle; the parent retains its `File`. |
| stderr `merge_with_stdout()` | Both child output streams use the stdout destination. No separate stderr pipe is created. |

### Byte-stream contract {#streams-and-pipes--byte-stream-contract}

[`ChildInput::write_some()`](/docs/reference/process/types/childinput/#write-some) and [`ChildOutput::read_some()`](/docs/reference/process/types/childoutput/#read-some) are synchronous byte transfers. A positive result may be smaller than the requested span. A zero-byte read means EOF, after all writers of that pipe are closed. A zero-length span returns zero without performing I/O; do not confuse that with EOF. `write_some()` on a pipe whose reader has closed reports [`broken_pipe`](/docs/reference/process/errors/broken_pipe/) when the provider can classify it; the POSIX provider suppresses only the SIGPIPE caused by that write, preserving a signal already pending for the caller. `close()` explicitly releases an endpoint and reports close-time errors. Repeated close after a prior successful close is a contract fault; a prior close failure is cached.

Run this complete example with [direct source execution](/docs/toolchain/commands/run/). It writes a line to a child, closes the input writer, drains its stdout to EOF, and waits for a successful exit. The child uses [`vix::input()`](/docs/reference/standard/functions/input/) and [`vix::print()`](/docs/reference/standard/functions/print/).

**main.cpp**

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
$ vix main.cpp
sample
```

The successful output is `sample`. Closing stdin is important for a child that reads until EOF. Pipe reads and writes are byte-oriented; a write is not guaranteed to correspond to one read. The loop handles partial writes and reads. It does not impose a general output cap: for untrusted or unbounded child output, count bytes and stop or stream them to a controlled sink under an application policy.

### Capture stdout and stderr separately {#streams-and-pipes--capture-stdout-and-stderr-separately}

Run the next program with [direct source execution](/docs/toolchain/commands/run/). It starts a controlled child that writes one short line to each output stream. The parent requests two pipes with [`StandardOutput::pipe()`](/docs/reference/process/types/standardoutput/#pipe) and [`StandardError::pipe()`](/docs/reference/process/types/standarderror/#pipe), transfers both read endpoints, and displays the bytes after observing EOF and exit. Vix Standard has no stderr printing helper in this example, so the child uses the ordinary C `std::fputs` for its diagnostic.

**main.cpp**

```cpp
#include <array>
#include <cstddef>
#include <cstdio>
#include <string>
#include <utility>
#include <vix/Args.hpp>
#include <vix/Print.hpp>
#include <vix/files/Path.hpp>
#include <vix/process/ProcessDomain.hpp>

bool read_to_end(vix::process::ChildOutput& output, std::string& text)
{
    std::array<std::byte, 64> buffer{};
    for (;;)
    {
        auto count = output.read_some(buffer);
        if (!count)
        {
            return false;
        }
        if (count.value() == 0)
        {
            return true;
        }
        text.append(reinterpret_cast<const char*>(buffer.data()), count.value());
    }
}

int main(int argc, char** argv)
{
    auto arguments = vix::args(argc, argv);
    if (!arguments.empty() && arguments[0] == "--child")
    {
        if (!vix::print("result"))
        {
            return 1;
        }
        return std::fputs("diagnostic\n", stderr) >= 0 ? 0 : 2;
    }
    auto path = vix::files::Path::from_utf8(argv[0]);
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
    if (!spec.add_argument("--child"))
    {
        return 5;
    }
    spec.set_stdout(vix::process::StandardOutput::pipe());
    spec.set_stderr(vix::process::StandardError::pipe());
    auto started = vix::process::spawn(std::move(spec));
    if (!started)
    {
        return 6;
    }
    auto child = started.take();
    auto output_result = child.take_stdout();
    auto error_result = child.take_stderr();
    if (!output_result || !error_result)
    {
        (void)child.terminate();
        (void)child.wait();
        return 7;
    }
    auto output = output_result.take();
    auto error_output = error_result.take();
    std::string result_text;
    std::string error_text;
    if (!read_to_end(output, result_text) || !read_to_end(error_output, error_text))
    {
        (void)child.terminate();
        (void)child.wait();
        return 8;
    }
    if (!output.close() || !error_output.close())
    {
        (void)child.wait();
        return 9;
    }
    auto status = child.wait();
    if (!status || !status.value().succeeded())
    {
        return 10;
    }
    if (!result_text.empty() && result_text.back() == '\n')
    {
        result_text.pop_back();
    }
    if (!error_text.empty() && error_text.back() == '\n')
    {
        error_text.pop_back();
    }
    if (!vix::print("stdout:", result_text))
    {
        return 11;
    }
    return vix::print("stderr:", error_text) ? 0 : 12;
}
```

```console
$ vix main.cpp
stdout: result
stderr: diagnostic
```

The program exited with code zero on Linux x86-64 with Vix 3.0.2. Build progress, when emitted, is separate from these two program lines. The parent removes the known final newline from each captured line before printing. It reads stdout before stderr, which is safe for this deliberately bounded output. Do not apply that sequence to an arbitrary child: if stderr fills while the parent is waiting for stdout EOF, both processes can block. Drain both streams independently, merge them with [`StandardError::merge_with_stdout()`](/docs/reference/process/types/standarderror/#merge-with-stdout), or redirect one to a suitable open [`files::File`](/docs/reference/files/types/file/). A file-backed policy borrows the File through launch; create or truncate that file deliberately with [Files open and writing](/docs/domains/files/#writing-files) before handing it to Process.

### Blocking and deadlock {#streams-and-pipes--blocking-and-deadlock}

```text
parent: wait for child exit  <--- child: write to full stdout pipe
parent: read only stdout    <--- child: write to full stderr pipe
parent: write to stdin      <--- child: wait for parent to drain stdout
```

Pipe capacity is finite. `wait()` does not drain a pipe. If a child can produce substantial data on both stdout and stderr, drain both concurrently, merge them when separation is unnecessary, or redirect one to a suitable file. When sending substantial stdin while collecting output, arrange independent progress for writing and reading and close the input writer when done. Keeping an extra writer open can prevent EOF. These are application-level communication responsibilities; the Process Domain does not provide a deadlock-proof `communicate()` or full-output collector. A timed wait can stop the parent's wait but does not unblock or terminate the child.

### Source code {#streams-and-pipes--source-code}

- [Process.hpp: process handle, waiting, termination and pipe transfer](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp: Linux, macOS and Android provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp: Windows provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

### Related documentation {#streams-and-pipes--related-documentation}

- [Process overview](/docs/domains/process/)
- [Process API reference](/docs/reference/process/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Files Domain](/docs/domains/files/)
- [Platform support](/docs/domains/process/#platform-security)
