# vix::process::errors::observation_lost

**Header:** `<vix/process/Errors.hpp>` · **Domain:** `vix.process` · **Code:** `14`

```cpp
inline constexpr auto observation_lost = ErrorIdentity::define<"vix.process">(14);
```

The POSIX provider can no longer reliably observe the child status. Its reaper records this condition when the native wait reports that the child is no longer available for observation. The process may have exited, but this handle cannot establish its final [`ExitStatus`](/docs/reference/process/types/exitstatus/). The Windows provider does not currently produce this identity.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic code. The associated `Error` may carry an operating-system code or more context. Match the identity to classify the failure; do not match incidental message text.

## Handling

On POSIX, avoid independently reaping a child that Vix owns, such as a separate `waitpid` call. Once observation is lost, this handle cannot promise a reliable final status.

## Example

```cpp
auto status = process.wait();
if (!status)
{
    if (status.error().identity() == vix::process::errors::observation_lost)
    {
        // Do not infer the child's exit code from this handle.
    }
}
```

Here `process` is a live `vix::process::Process`. Do not use its numeric identifier to act on a process whose observation was lost; identifiers can be reused.

The identity classifies a Process Domain error value. A child may also print its own error text or exit nonzero without producing this identity. Native error details and exact message wording can vary by platform.

## Source code

- [Errors.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L350)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
