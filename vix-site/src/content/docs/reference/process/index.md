# Process API reference

The Vix 3.0.2 Process API contains 12 value and handle types, one function, one enumeration with two enumerators, and 20 error identities. The umbrella `<vix/process/ProcessDomain.hpp>` includes the public declarations without adding another API identity.

[`ProcessSpec`](/docs/reference/process/types/processspec/) describes a launch; [`spawn()`](/docs/reference/process/functions/spawn/) attempts creation; [`Process`](/docs/reference/process/types/process/) owns the resulting child observation and untaken pipes. [`ExitStatus`](/docs/reference/process/types/exitstatus/) is available only after successful termination observation. A failed launch and a child that exits unsuccessfully are distinct outcomes.

- [Types](/docs/reference/process/types/)
- [Functions](/docs/reference/process/functions/)
- [Enumerations](/docs/reference/process/enums/)
- [Error identities](/docs/reference/process/errors/)

## Source code

- [ProcessDomain.hpp: convenience include and Domain overview](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/ProcessDomain.hpp)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)
- [WASI provider: unsupported launch boundary](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Process concepts](/docs/domains/process/api-reference/)
- [Results and errors](/docs/standard/results-errors/)
