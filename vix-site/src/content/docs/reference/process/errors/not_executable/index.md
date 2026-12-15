# vix::process::errors::not_executable

**Header:** `<vix/process/Errors.hpp>` · **Domain:** `vix.process` · **Code:** `2`

```cpp
inline constexpr auto not_executable = ErrorIdentity::define<"vix.process">(2);
```

The Windows provider maps the native bad executable format error to this identity when `spawn()` fails. The POSIX provider does not currently produce this identity; its launch-error mapping can classify a similar condition differently. A file's existence alone does not prove that the operating system can execute it.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic code. The associated `Error` may carry an operating-system code or more context. Match the identity to classify the failure; do not match incidental message text.

## Handling

Check the Windows executable format and access permissions. This identity is a Windows provider classification; a POSIX host can classify a similar native failure under a different identity.

## Example

```cpp
auto started = vix::process::spawn(spec);
if (!started)
{
    if (started.error().identity() == vix::process::errors::not_executable)
    {
        // Select a program in a format supported by this host.
    }
}
```

Here `spec` is a configured `vix::process::ProcessSpec`. On another platform, inspect the returned error rather than expecting this particular identity.

The identity classifies a Process Domain error value. A child may also print its own error text or exit nonzero without producing this identity. Native error details and exact message wording can vary by platform.

## Source code

- [Errors.hpp: public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Errors.hpp#L103)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
