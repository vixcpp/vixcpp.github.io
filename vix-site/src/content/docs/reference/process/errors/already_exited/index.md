# vix::process::errors::already_exited

**Header:** `<vix/process/Errors.hpp>` · **Domain:** `vix.process` · **Code:** `17`

```cpp
inline constexpr auto already_exited = ErrorIdentity::define<"vix.process">(17);
```

A termination request found that the managed child had already exited. This is not a successful termination request and does not erase an observed status.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic code. The associated `Error` may carry an operating-system code or more context. Match the identity to classify the failure; do not match incidental message text.

## Handling

The process status was already observed before `terminate()` was requested. Use the cached `wait()` result to inspect the outcome; no further termination is needed for that child.

The identity classifies a Process Domain error value. A child may also print its own error text or exit nonzero without producing this identity. Native error details and exact message wording can vary by platform.

## Example

Here `child` is a managed `Process`. `terminate()` does not collect or replace its exit status.

```cpp
auto stopped = child.terminate();
if (!stopped &&
    stopped.error().identity() == vix::process::errors::already_exited)
{
    // Inspect the child outcome through wait().
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L416)
- [ProcessPosix.cpp: POSIX behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp: Windows behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
