# Process enumerations

`ExitKind` classifies an observed child termination. It does not encode a Process operation error, an operating-system signal number, or an application-specific interpretation of a nonzero exit code.

- [`ExitKind`](/docs/reference/process/enums/exitkind/) classifies child termination.

## Source code

- [ExitStatus.hpp: enum declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/ExitStatus.hpp#L173)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Waiting and outcomes](/docs/domains/process/waiting-and-outcomes/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
