# API reference

The [Process symbol reference](/docs/reference/process/) documents public types, factories, methods, the `spawn()` function, the `ExitKind` enumeration and all 20 error identities. The umbrella `<vix/process/ProcessDomain.hpp>` includes the application headers without adding another API identity. Private state types and provider helpers are excluded.

| API group | Start here |
| --- | --- |
| Launch configuration | [`Executable`](/docs/reference/process/types/executable/), [`ProcessSpec`](/docs/reference/process/types/processspec/), [`Environment`](/docs/reference/process/types/environment/) |
| Standard streams | [`StandardInput`](/docs/reference/process/types/standardinput/), [`StandardOutput`](/docs/reference/process/types/standardoutput/), [`StandardError`](/docs/reference/process/types/standarderror/) |
| Running child and pipes | [`Process`](/docs/reference/process/types/process/), [`ChildInput`](/docs/reference/process/types/childinput/), [`ChildOutput`](/docs/reference/process/types/childoutput/) |
| Outcomes | [`WaitOptions`](/docs/reference/process/types/waitoptions/), [`ExitStatus`](/docs/reference/process/types/exitstatus/), [`ExitKind`](/docs/reference/process/enums/exitkind/), [`ProcessId`](/docs/reference/process/types/processid/) |
| Failures | [Process error identities](/docs/reference/process/errors/) |

The reference describes published Vix 3.0.2. Check the version of an installed SDK before using these declarations. The [conceptual guides](/docs/domains/process/) explain how to compose the interfaces; the pages here give their exact signatures and contracts.

## Source code

- [Process.hpp: process handle, waiting, termination and pipe transfer](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp: Linux, macOS and Android provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp: Windows provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process overview](/docs/domains/process/)
- [Process API reference](/docs/reference/process/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Files Domain](/docs/domains/files/)
- [Platform support](/docs/domains/process/platform-security/)
