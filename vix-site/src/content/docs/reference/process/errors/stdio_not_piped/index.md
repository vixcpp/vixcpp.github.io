# vix::process::errors::stdio_not_piped

**Header:** `<vix/process/Errors.hpp>` · **Domain:** `vix.process` · **Code:** `8`

```cpp
inline constexpr auto stdio_not_piped = ErrorIdentity::define<"vix.process">(8);
```

`Process::take_stdin()`, `take_stdout()`, or `take_stderr()` was called for a stream that was not configured as its own pipe. Inherited, null, and file-backed streams have no parent-side pipe endpoint to transfer. Merging stderr with stdout does not create a separate stderr pipe.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic code. The associated `Error` may carry an operating-system code or more context. Match the identity to classify the failure; do not match incidental message text.

## Handling

Call `take_stdin()`, `take_stdout()` or `take_stderr()` only after selecting that stream’s `pipe()` policy. Merging stderr into stdout creates no separate stderr pipe.

## Example

```cpp
auto errors = process.take_stderr();
if (!errors)
{
    if (errors.error().identity() == vix::process::errors::stdio_not_piped)
    {
        // No separate stderr endpoint was configured.
    }
}
```

Here `process` is a valid `vix::process::Process`. Configure `StandardError::pipe()` before spawning if the parent needs to read stderr separately.

The identity classifies a Process Domain error value. A child may also print its own error text or exit nonzero without producing this identity. Native error details and exact message wording can vary by platform.

## Source code

- [Errors.hpp: public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Errors.hpp#L226)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
