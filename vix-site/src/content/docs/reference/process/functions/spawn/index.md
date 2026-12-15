# vix::process::spawn()

**Header:** `<vix/process/Process.hpp>` · **Namespace:** `vix::process`

```cpp
[[nodiscard]] vix::Result<Process> spawn(ProcessSpec);
```

The value argument carries executable selection, copied arguments, environment, working directory and stream policies. The function prepares native handles and launches one child. Success returns a move-only [`Process`](/docs/reference/process/types/process/) that owns observation state and untaken pipe endpoints; it does not wait for child completion or imply a zero exit status. A relative executable path is interpreted under the child's selected directory by the provider. `Executable::search_path()` consults the effective child `PATH`.

Failure is a [`Result`](/docs/reference/standard/types/result/) error, with a `vix.process` identity from the [error list](/docs/reference/process/errors/). Open file policies borrow `files::File` through completion of this call. The specification can be copied before launch, but callers must not mutate the same object concurrently. On WASI Preview 2, the provider returns `unsupported_capability`.

A successful launch can be followed by a child loader or program failure. Use `wait()` and inspect [`ExitStatus`](/docs/reference/process/types/exitstatus/) when the outcome matters. The child inherits the caller's OS permissions; no sandbox or resource quota is installed.

## Source code

- [Process.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Process.hpp)
- [POSIX provider — Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider — process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)
- [WASI provider — unsupported launch boundary](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [getting-started](/docs/domains/process/getting-started/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
