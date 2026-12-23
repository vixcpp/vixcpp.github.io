# vix::process::errors::broken_pipe

**Header:** `<vix/process/Errors.hpp>` · **Domain:** `vix.process` · **Code:** `10`

```cpp
inline constexpr auto broken_pipe = ErrorIdentity::define<"vix.process">(10);
```

A write to piped child input failed because the receiving endpoint was closed or the operating system rejected the write. Earlier writes may have been accepted without being consumed by the child.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic code. The associated `Error` may carry an operating-system code or more context. Match the identity to classify the failure; do not match incidental message text.

## Handling

Treat the child’s input reader as closed. Stop writing, close the parent endpoint and observe the child outcome if relevant. A successful earlier write does not prove the child consumed all bytes.

The identity classifies a Process Domain error value. A child may also print its own error text or exit nonzero without producing this identity. Native error details and exact message wording can vary by platform.

## Example

Here `input` is a transferred `ChildInput` and `bytes` is a live byte span.

```cpp
auto written = input.write_some(bytes);
if (!written &&
    written.error().identity() == vix::process::errors::broken_pipe)
{
    // Stop writing and observe the child outcome.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L269)
- [ProcessPosix.cpp: POSIX behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp: Windows behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
