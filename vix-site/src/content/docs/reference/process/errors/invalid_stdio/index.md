# vix::process::errors::invalid_stdio

**Header:** `<vix/process/Errors.hpp>` · **Domain:** `vix.process` · **Code:** `7`

```cpp
inline constexpr auto invalid_stdio = ErrorIdentity::define<"vix.process">(7);
```

A configured standard stream could not be prepared during process creation. The POSIX and Windows providers report this identity when duplicating a file-backed stream fails. Windows can also report it while preparing inherited standard handles. This is a launch failure, before a usable [`Process`](/docs/reference/process/types/process/) is returned.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic code. The associated `Error` may carry an operating-system code or more context. Match the identity to classify the failure; do not match incidental message text.

## Handling

Keep file-backed `files::File` objects open with the access required by the selected stream until `spawn()` completes. Check that inherited standard handles are valid in the parent environment.

## Example

```cpp
auto started = vix::process::spawn(spec);
if (!started)
{
    if (started.error().identity() == vix::process::errors::invalid_stdio)
    {
        // Inspect the configured stdin, stdout, and stderr resources.
    }
}
```

Here `spec` is a configured `vix::process::ProcessSpec`. File-backed stream configurations borrow their `vix::files::File` objects; keep those objects alive until `spawn()` returns.

The identity classifies a Process Domain error value. A child may also print its own error text or exit nonzero without producing this identity. Native error details and exact message wording can vary by platform.

## Source code

- [Errors.hpp: public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Errors.hpp#L207)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
