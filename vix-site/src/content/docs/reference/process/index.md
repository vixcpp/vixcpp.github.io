# Process API reference

The public Process API contains 12 value and handle types, one function, one enumeration with two enumerators, and 20 error identities. The umbrella `<vix/process/ProcessDomain.hpp>` only includes those declarations. The reference follows audited source revision [`1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`](https://github.com/vixcpp/vix/tree/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process).

- [Types](/docs/reference/process/types/)
- [Functions](/docs/reference/process/functions/)
- [Enumerations](/docs/reference/process/enums/)
- [Error identities](/docs/reference/process/errors/)

## Source code

- [ProcessDomain.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/ProcessDomain.hpp)
- [POSIX provider — Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider — process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)
- [WASI provider — unsupported launch boundary](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [api-reference](/docs/domains/process/api-reference/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
