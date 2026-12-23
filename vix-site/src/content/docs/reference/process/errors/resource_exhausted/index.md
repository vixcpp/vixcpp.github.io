# vix::process::errors::resource_exhausted

**Header:** `<vix/process/Errors.hpp>` · **Domain:** `vix.process` · **Code:** `11`

```cpp
inline constexpr auto resource_exhausted = ErrorIdentity::define<"vix.process">(11);
```

The provider classified a native resource allocation failure. It maps certain descriptor, handle, or process creation errors to this identity; the POSIX reaper can also report it when its support thread cannot be started. Other allocation failures can be reported as [`spawn_failed`](/docs/reference/process/errors/spawn_failed/) depending on where they occur. This identity does not promise a particular resource limit or retry interval.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic code. The associated `Error` may carry an operating-system code or more context. Match the identity to classify the failure; do not match incidental message text.

## Handling

Reduce simultaneous child count and open handles or descriptors; retry only under an application policy that bounds repeated attempts. Native process, pipe and helper-thread creation can all consume finite resources.

## Example

```cpp
auto started = vix::process::spawn(spec);
if (!started)
{
    if (started.error().identity() == vix::process::errors::resource_exhausted)
    {
        // Apply the application's process admission or retry policy.
    }
}
```

Here `spec` is a configured `vix::process::ProcessSpec`. Releasing owned handles may help, but a later attempt can still fail because system resources are shared with other software.

The identity classifies a Process Domain error value. A child may also print its own error text or exit nonzero without producing this identity. Native error details and exact message wording can vary by platform.

## Source code

- [Errors.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L291)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
