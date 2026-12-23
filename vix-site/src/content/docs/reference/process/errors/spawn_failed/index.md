# vix::process::errors::spawn_failed

**Header:** `<vix/process/Errors.hpp>` · **Domain:** `vix.process` · **Code:** `12`

```cpp
inline constexpr auto spawn_failed = ErrorIdentity::define<"vix.process">(12);
```

`spawn()` could not complete child creation or launch and the provider did not map the failure to a more specific Process identity. The POSIX provider uses this identity for several setup and launch failures; Windows uses it for several native preparation and `CreateProcessW` failures. It does not represent a child that launched and then exited with a nonzero status.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic code. The associated `Error` may carry an operating-system code or more context. Match the identity to classify the failure; do not match incidental message text.

## Handling

Inspect the associated native error and the configured executable, directory and streams. The provider could not complete launch, but this identity does not specify one universal cause.

## Example

```cpp
auto started = vix::process::spawn(spec);
if (!started)
{
    if (started.error().identity() == vix::process::errors::spawn_failed)
    {
        // Inspect the error context; no Process handle was returned.
    }
}
```

Here `spec` is a configured `vix::process::ProcessSpec`. There is no child exit status in this result; a successfully created child must be observed through its `Process` handle.

The identity classifies a Process Domain error value. A child may also print its own error text or exit nonzero without producing this identity. Native error details and exact message wording can vary by platform.

## Source code

- [Errors.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L309)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
