# vix::process::errors::wait_failed

**Header:** `<vix/process/Errors.hpp>` · **Domain:** `vix.process` · **Code:** `13`

```cpp
inline constexpr auto wait_failed = ErrorIdentity::define<"vix.process">(13);
```

The operating system could not complete a child wait or retrieve its exit status. This is an operation failure, distinct from a successfully observed nonzero child exit code. `Process::wait()` returns a failed `Result`; the options overload reports a failed `Completion`.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic code. The associated `Error` may carry an operating-system code or more context. Match the identity to classify the failure; do not match incidental message text.

## Handling

Preserve the `Process` handle while investigating the associated native observation error. Do not assume the child has stopped; a failed wait is not an `ExitStatus`.

## Example

```cpp
auto status = process.wait();
if (!status)
{
    if (status.error().identity() == vix::process::errors::wait_failed)
    {
        // The child's final status was not observed.
    }
}
```

Here `process` is a valid `vix::process::Process`. Preserve its ownership while deciding whether another observation is possible.

The identity classifies a Process Domain error value. A child may also print its own error text or exit nonzero without producing this identity. Native error details and exact message wording can vary by platform.

## Source code

- [Errors.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L330)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
