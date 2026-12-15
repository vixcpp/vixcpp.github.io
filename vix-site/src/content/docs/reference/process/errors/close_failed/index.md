# vix::process::errors::close_failed

**Header:** `<vix/process/Errors.hpp>` · **Domain:** `vix.process` · **Code:** `19`

```cpp
inline constexpr auto close_failed = ErrorIdentity::define<"vix.process">(19);
```

Explicit closure of a parent-side pipe endpoint failed in the native layer. The endpoint records the failure and a later `close()` reports the recorded error rather than repeating the native close.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic code. The associated `Error` may carry an operating-system code or more context. Match the identity to classify the failure; do not match incidental message text.

## Handling

An explicit pipe endpoint close failed. The error is retained by the endpoint for a subsequent close call; do not assume EOF or resource release from this failed result.

The identity classifies a Process Domain error value. A child may also print its own error text or exit nonzero without producing this identity. Native error details and exact message wording can vary by platform.

## Example

Here `input` is a `ChildInput` endpoint with exclusive access during close.

```cpp
auto closed = input.close();
if (!closed &&
    closed.error().identity() == vix::process::errors::close_failed)
{
    // Preserve the close error for diagnostics.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Errors.hpp#L458)
- [ProcessPosix.cpp: POSIX behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp: Windows behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
