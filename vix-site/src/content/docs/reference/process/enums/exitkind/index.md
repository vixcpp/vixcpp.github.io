# vix::process::ExitKind

**Header:** `<vix/process/ExitStatus.hpp>`

```cpp
enum class ExitKind
{
    exited,
    abnormal
};
```

## exited

The provider observed normal exit. `ExitStatus::exit_code()` contains a value, which can be nonzero.

## abnormal

The POSIX provider observed signal termination; no exit code is supplied. Windows forced termination through `TerminateProcess` is currently reported as `exited` with its termination code. Do not interpret `abnormal` as a portable signal record; this type does not expose a signal number.

## Source code

- [ExitStatus.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/ExitStatus.hpp)
- [POSIX provider — Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider — process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)
- [WASI provider — unsupported launch boundary](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [waiting-and-outcomes](/docs/domains/process/waiting-and-outcomes/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
