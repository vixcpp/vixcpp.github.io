# vix::process::errors::termination_failed

**Header:** `<vix/process/Errors.hpp>` · **Domain:** `vix.process` · **Code:** `16`

```cpp
inline constexpr auto termination_failed = ErrorIdentity::define<"vix.process">(16);
```

The operating system rejected or failed a request from [`Process::terminate()`](/docs/reference/process/types/process/) to force termination of a managed child. The call does not return an `ExitStatus`; even a successful request must be followed by waiting to confirm the child's final state. A failed request does not establish whether the child has exited in the meantime.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic code. The associated `Error` may carry an operating-system code or more context. Match the identity to classify the failure; do not match incidental message text.

## Handling

Inspect the associated native error and retain the handle until the child state is understood. A failed termination request does not establish that the child is still running or has exited.

## Example

```cpp
auto requested = process.terminate();
if (!requested)
{
    if (requested.error().identity() == vix::process::errors::termination_failed)
    {
        // Inspect the error and determine how to observe the child.
    }
}
```

Here `process` is a valid `vix::process::Process`. Do not treat the return from `terminate()` as confirmation that all child resources have been released.

The identity classifies a Process Domain error value. A child may also print its own error text or exit nonzero without producing this identity. Native error details and exact message wording can vary by platform.

## Source code

- [Errors.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L399)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
