# vix::process::errors::executable_not_found

**Header:** `<vix/process/Errors.hpp>` · **Domain:** `vix.process` · **Code:** `1`

```cpp
inline constexpr auto executable_not_found = ErrorIdentity::define<"vix.process">(1);
```

The requested executable could not be resolved or a launch lookup reported absence. A valid `Executable` value establishes only the requested name or path form, not that a runnable program exists.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic code. The associated `Error` may carry an operating-system code or more context. Match the identity to classify the failure; do not match incidental message text.

## Handling

Check the selected path or effective child `PATH`. A successful `Executable` factory call validates a name or path shape, not existence. If using lookup by name, inspect the child environment configured on `ProcessSpec`.

The identity classifies a Process Domain error value. A child may also print its own error text or exit nonzero without producing this identity. Native error details and exact message wording can vary by platform.

## Example

Here `spec` is a configured `ProcessSpec`. No child `Process` is returned on this failure.

```cpp
auto started = vix::process::spawn(spec);
if (!started &&
    started.error().identity() == vix::process::errors::executable_not_found)
{
    // Check the requested path or effective child PATH.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L85)
- [ProcessPosix.cpp: POSIX behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp: Windows behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
