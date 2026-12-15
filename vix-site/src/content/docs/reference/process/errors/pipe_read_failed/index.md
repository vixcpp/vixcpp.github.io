# vix::process::errors::pipe_read_failed

**Header:** `<vix/process/Errors.hpp>` · **Domain:** `vix.process` · **Code:** `18`

```cpp
inline constexpr auto pipe_read_failed = ErrorIdentity::define<"vix.process">(18);
```

A native read from a child stdout or stderr pipe failed. [`ChildOutput::read_some()`](/docs/reference/process/types/childoutput/) returns a failed `Result` for this condition. A successful zero-byte read with a nonempty destination buffer instead indicates end-of-file.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic code. The associated `Error` may carry an operating-system code or more context. Match the identity to classify the failure; do not match incidental message text.

## Handling

Stop treating partial output as a complete response. Inspect the native read error, close the endpoint when appropriate, and separately wait for or terminate the child.

## Example

```cpp
std::array<std::byte, 4096> buffer{};
auto count = output.read_some(buffer);
if (!count)
{
    if (count.error().identity() == vix::process::errors::pipe_read_failed)
    {
        // The bytes read before this call remain the application's data.
    }
}
```

Here `output` is an open `vix::process::ChildOutput`. Reading may block; this error does not imply that the child has terminated. Observe its status separately.

The identity classifies a Process Domain error value. A child may also print its own error text or exit nonzero without producing this identity. Native error details and exact message wording can vary by platform.

## Source code

- [Errors.hpp: public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Errors.hpp#L434)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
