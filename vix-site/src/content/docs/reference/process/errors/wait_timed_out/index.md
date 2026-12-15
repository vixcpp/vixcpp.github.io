# vix::process::errors::wait_timed_out

**Header:** `<vix/process/Errors.hpp>` · **Domain:** `vix.process` · **Code:** `15`

```cpp
inline constexpr auto wait_timed_out = ErrorIdentity::define<"vix.process">(15);
```

The deadline supplied through `WaitOptions` was reached before child termination was observed. `Process::wait(WaitOptions)` reports a `Failure` completion carrying this identity, not a `Cancelled` completion or an `ExitStatus`. The child may still be running; the waiting deadline does not terminate it.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic code. The associated `Error` may carry an operating-system code or more context. Match the identity to classify the failure; do not match incidental message text.

## Handling

The deadline stopped this wait only. The child may continue running. Wait again with a suitable deadline, or explicitly request termination and then confirm exit.

## Example

```cpp
auto completion = process.wait(vix::process::WaitOptions{
    {},
    vix::Deadline::after(vix::Duration::milliseconds(1000))
});
if (completion.status() == vix::CompletionStatus::Failure &&
    completion.error().identity() == vix::process::errors::wait_timed_out)
{
    // The wait ended. Decide separately what to do with the child.
}
```

Here `process` is a valid `vix::process::Process`. A later wait can still obtain its final status. A timeout racing with exit does not establish that the child was still running at the moment the caller inspected the completion.

The identity classifies a Process Domain error value. A child may also print its own error text or exit nonzero without producing this identity. Native error details and exact message wording can vary by platform.

## Source code

- [Errors.hpp: public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Errors.hpp#L376)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
