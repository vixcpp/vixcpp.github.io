# Process types

Configuration values exist before child creation. A `Process` and its pipe endpoints exist only after a successful `spawn()`; the endpoints can be transferred independently from the process handle. The references below define the operations and lifetime rules for each type.

- [`vix::process::Executable`](/docs/reference/process/types/executable/): An owning, reusable executable selection. It does not launch or inspect a program.
- [`vix::process::Environment`](/docs/reference/process/types/environment/): Immutable child-environment configuration. POSIX names are case-sensitive; Windows matching is case-insensitive.
- [`vix::process::ProcessSpec`](/docs/reference/process/types/processspec/): Owning launch configuration except file-backed stream policies, which borrow a [`files::File`](/docs/reference/files/types/file/) until `spawn()` finishes.
- [`vix::process::StandardInput`](/docs/reference/process/types/standardinput/): Child standard-input policy. The selected mode is independent of stdout and stderr.
- [`vix::process::StandardOutput`](/docs/reference/process/types/standardoutput/): Child standard-output policy.
- [`vix::process::StandardError`](/docs/reference/process/types/standarderror/): Child standard-error policy. It can be independent or merged into stdout.
- [`vix::process::Process`](/docs/reference/process/types/process/): Move-only managed child handle. Preserve its lifetime during member calls; serialize endpoint transfer and destruction against other access.
- [`vix::process::ChildInput`](/docs/reference/process/types/childinput/): Exclusive parent writer for piped child stdin. Do not concurrently close and write the same object.
- [`vix::process::ChildOutput`](/docs/reference/process/types/childoutput/): Exclusive parent reader for piped child stdout or stderr. Do not concurrently close and read the same object.
- [`vix::process::ProcessId`](/docs/reference/process/types/processid/): Opaque diagnostic process identity. A native PID may be reused and does not confer ownership.
- [`vix::process::ExitStatus`](/docs/reference/process/types/exitstatus/): Observed child outcome. A nonzero exit code is an outcome, not a failed Process operation.
- [`vix::process::WaitOptions`](/docs/reference/process/types/waitoptions/): Value holding a cancellation token and optional deadline for `Process::wait()`. Both defaults mean an unrestricted wait.

## Example

```cpp
auto executable = vix::process::Executable::search_path(program_name);
if (executable)
{
    vix::process::ProcessSpec spec(executable.take());
    spec.set_stdout(vix::process::StandardOutput::pipe());
    // spawn(spec) creates the child; spec alone does not.
}
```

Here `program_name` is a valid `std::string_view` search name. A pipe selected in the specification belongs to the returned `Process` until `take_stdout()` transfers its parent endpoint.

## Source code

- [ProcessDomain.hpp: public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/ProcessDomain.hpp)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)
- [WASI provider: unsupported launch boundary](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Process concepts](/docs/domains/process/api-reference/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
