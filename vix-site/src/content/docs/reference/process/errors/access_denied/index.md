# vix::process::errors::access_denied

**Header:** `<vix/process/Errors.hpp>` · **Domain:** `vix.process` · **Code:** `3`

```cpp
inline constexpr auto access_denied = ErrorIdentity::define<"vix.process">(3);
```

The OS rejected a process launch or access to a required executable, working directory, or configured stream resource.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic code. The associated `Error` may carry an operating-system code or more context. Match the identity to classify the failure; do not match incidental message text.

## Handling

Check executable permissions, directory traversal and access to any configured working directory or stream file. The OS remains the authority for these permissions.

The identity classifies a Process Domain error value. A child may also print its own error text or exit nonzero without producing this identity. Native error details and exact message wording can vary by platform.

## Example

Here `spec` is an already configured `ProcessSpec`. A denied launch returns no managed child.

```cpp
auto started = vix::process::spawn(spec);
if (!started &&
    started.error().identity() == vix::process::errors::access_denied)
{
    // Inspect the selected executable and required resource permissions.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Errors.hpp#L125)
- [ProcessPosix.cpp: POSIX behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp: Windows behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
