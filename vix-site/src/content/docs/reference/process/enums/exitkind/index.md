# vix::process::ExitKind

**Header:** `<vix/process/ExitStatus.hpp>` · **Namespace:** `vix::process`

```cpp
enum class ExitKind
{
    exited,
    abnormal
};
```

## exited

The provider observed ordinary exit. [`ExitStatus::exit_code()`](/docs/reference/process/types/exitstatus/#exit-code) contains a value, which can be nonzero. The child program defines what a nonzero code means.

## abnormal

The POSIX provider observed signal termination; no exit code is supplied. The Windows provider reports the numeric result of `GetExitCodeProcess`, including a forced `TerminateProcess` result, as `exited`. Do not interpret `abnormal` as a portable signal record; this type does not expose a signal number.

## Example

Given an observed `ExitStatus status`:

```cpp
if (status.kind() == vix::process::ExitKind::exited)
{
    auto code = status.exit_code();
    // Inspect the optional child-defined exit code.
}
else
{
    // No portable exit code or signal number is available here.
}
```

The status describes child termination; it does not report whether the preceding `wait()` operation itself succeeded.

## Source code

- [ExitStatus.hpp: enum declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/ExitStatus.hpp#L173)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Waiting and outcomes](/docs/domains/process/waiting-and-outcomes/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
