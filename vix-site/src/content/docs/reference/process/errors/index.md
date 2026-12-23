# Process error identities

These 20 public identities classify failures in the `vix.process` domain. A `vix::Result` failure means a Process operation failed. A successfully launched external program can still exit nonzero without producing one of these errors. A child may also write diagnostic text to its own stderr; that text is separate from a Vix error identity.

| Identity | Meaning |
| --- | --- |
| [`executable_not_found`](/docs/reference/process/errors/executable_not_found/) | No executable candidate was found, or a platform launch lookup reported absence. |
| [`not_executable`](/docs/reference/process/errors/not_executable/) | The Windows provider classified a candidate as not executable; POSIX may classify a similar native error differently. |
| [`access_denied`](/docs/reference/process/errors/access_denied/) | The operating system refused launch or access to a needed resource. |
| [`invalid_argument`](/docs/reference/process/errors/invalid_argument/) | Executable name, path or child argument failed public validation; Windows can also reject a command line over its limit. |
| [`invalid_environment`](/docs/reference/process/errors/invalid_environment/) | An environment name or value failed validation or native environment preparation. |
| [`invalid_working_directory`](/docs/reference/process/errors/invalid_working_directory/) | Working directory was empty or unavailable at launch. |
| [`invalid_stdio`](/docs/reference/process/errors/invalid_stdio/) | A configured file or inherited standard stream could not be prepared. |
| [`stdio_not_piped`](/docs/reference/process/errors/stdio_not_piped/) | A take_* method was called for a stream without its own pipe. |
| [`pipe_already_transferred`](/docs/reference/process/errors/pipe_already_transferred/) | A pipe endpoint was taken previously. |
| [`broken_pipe`](/docs/reference/process/errors/broken_pipe/) | The child closed the receiving end or the OS rejected a pipe write. |
| [`resource_exhausted`](/docs/reference/process/errors/resource_exhausted/) | Native handle, descriptor, thread, process or related resource allocation failed. |
| [`spawn_failed`](/docs/reference/process/errors/spawn_failed/) | The provider could not launch the child for a reason not classified more narrowly. |
| [`wait_failed`](/docs/reference/process/errors/wait_failed/) | Native termination observation failed. |
| [`observation_lost`](/docs/reference/process/errors/observation_lost/) | The POSIX provider lost reliable ownership of child status. |
| [`wait_timed_out`](/docs/reference/process/errors/wait_timed_out/) | A wait deadline expired; the child may still be running. |
| [`termination_failed`](/docs/reference/process/errors/termination_failed/) | The OS rejected a forced termination request. |
| [`already_exited`](/docs/reference/process/errors/already_exited/) | Termination was requested after exit was already observed. |
| [`pipe_read_failed`](/docs/reference/process/errors/pipe_read_failed/) | A native pipe read failed. |
| [`close_failed`](/docs/reference/process/errors/close_failed/) | Explicit endpoint closure failed. |
| [`unsupported_capability`](/docs/reference/process/errors/unsupported_capability/) | The host provider does not implement native child creation, as on WASI Preview 2. |

## Example

In this fragment, `spec` is a configured `ProcessSpec`. An absent executable is a launch failure, so no owning `Process` is returned:

```cpp
auto started = vix::process::spawn(spec);

if (!started &&
    started.error().identity() == vix::process::errors::executable_not_found)
{
    // Check the selected path or the effective child PATH.
}
```

Check the `Result` before accessing its error. Inspect a successfully launched child's [`ExitStatus`](/docs/reference/process/types/exitstatus/) separately.

## Source code

- [Errors.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)
- [WASI provider: unsupported launch boundary](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
