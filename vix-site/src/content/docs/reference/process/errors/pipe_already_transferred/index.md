# vix::process::errors::pipe_already_transferred

**Header:** `<vix/process/Errors.hpp>` · **Domain:** `vix.process` · **Code:** `9`

```cpp
inline constexpr auto pipe_already_transferred = ErrorIdentity::define<"vix.process">(9);
```

An owning parent-side pipe endpoint was already transferred from [`Process`](/docs/reference/process/types/process/) by `take_stdin()`, `take_stdout()`, or `take_stderr()`. A second call for the same stream returns this identity. It differs from [`stdio_not_piped`](/docs/reference/process/errors/stdio_not_piped/), which means no pipe was configured for that stream.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic code. The associated `Error` may carry an operating-system code or more context. Match the identity to classify the failure; do not match incidental message text.

## Handling

Retain the `ChildInput` or `ChildOutput` returned by the first successful `take_*()` call. The same parent endpoint cannot be taken twice.

## Example

```cpp
auto output = process.take_stdout();
if (!output)
{
    if (output.error().identity() == vix::process::errors::pipe_already_transferred)
    {
        // Continue using the ChildOutput obtained by the first call.
    }
}
```

Here `process` is a `vix::process::Process` with stdout configured as a pipe. The returned `ChildOutput` owns the endpoint independently of the process handle after transfer.

The identity classifies a Process Domain error value. A child may also print its own error text or exit nonzero without producing this identity. Native error details and exact message wording can vary by platform.

## Source code

- [Errors.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L248)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
