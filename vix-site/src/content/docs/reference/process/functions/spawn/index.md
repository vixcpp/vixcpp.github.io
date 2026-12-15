# vix::process::spawn()

**Header:** `<vix/process/Process.hpp>` · **Namespace:** `vix::process`

```cpp
[[nodiscard]] vix::Result<Process> spawn(ProcessSpec);
```

The value argument carries executable selection, owned argument strings, environment, working directory and stream policies. The function prepares native handles and attempts to launch one child. Success returns a move-only [`Process`](/docs/reference/process/types/process/) that owns observation state and untaken pipe endpoints. It does not wait for child completion or imply a zero exit status. A relative executable path is interpreted under the child's selected directory by the provider. [`Executable::search_path()`](/docs/reference/process/types/executable/) consults the effective child `PATH`.

Failure is a [`Result`](/docs/reference/standard/types/result/) error, with a `vix.process` identity from the [error list](/docs/reference/process/errors/). File-backed stream policies borrow [`files::File`](/docs/reference/files/types/file/) through completion of this call. The specification can be copied before launch, but callers must not mutate the same object concurrently. On WASI Preview 2, the provider returns [`unsupported_capability`](/docs/reference/process/errors/unsupported_capability/).

A successful launch can be followed by a child loader or program failure. Use `wait()` and inspect [`ExitStatus`](/docs/reference/process/types/exitstatus/) when the outcome matters. The child inherits the caller's OS permissions; no sandbox or resource quota is installed.

## Example

```cpp
auto started = vix::process::spawn(spec);
if (!started)
{
    // Inspect started.error(); there is no Process handle to wait on.
}
else
{
    auto child = started.take();
    auto status = child.wait();
    if (!status)
    {
        // Waiting failed; this is not a child exit code.
    }
    else if (!status.value().succeeded())
    {
        // The child terminated, but its outcome was not success.
    }
}
```

Here `spec` is a configured `vix::process::ProcessSpec` with inherited or otherwise nonblocking output streams. A blocking wait can deadlock if a piped output stream fills while the parent leaves it unread. See [streams and pipes](/docs/domains/process/streams-and-pipes/) for pipe coordination.

## Source code

- [Process.hpp: public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Process.hpp#L839)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)
- [WASI provider: unsupported launch boundary](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Getting started](/docs/domains/process/getting-started/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
