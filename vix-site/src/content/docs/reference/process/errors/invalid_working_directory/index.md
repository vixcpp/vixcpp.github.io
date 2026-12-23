# vix::process::errors::invalid_working_directory

**Header:** `<vix/process/Errors.hpp>` · **Domain:** `vix.process` · **Code:** `6`

```cpp
inline constexpr auto invalid_working_directory = ErrorIdentity::define<"vix.process">(6);
```

The configured working directory is empty or cannot be used by the child. An empty path is rejected by [`ProcessSpec::set_working_directory()`](/docs/reference/process/types/processspec/); existence and accessibility can fail later during `spawn()`. The parent process working directory is unaffected by either operation.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic code. The associated `Error` may carry an operating-system code or more context. Match the identity to classify the failure; do not match incidental message text.

## Handling

Supply a nonempty directory path. If validation succeeds but launch fails, verify that the directory exists and the child can access it on the host platform.

## Example

```cpp
auto configured = spec.set_working_directory(directory);
if (!configured)
{
    if (configured.error().identity() == vix::process::errors::invalid_working_directory)
    {
        // Supply a nonempty working-directory path.
    }
}
```

Here `spec` is a `vix::process::ProcessSpec` and `directory` is a `vix::files::Path`. A successful configuration call does not verify that the child can enter that directory when it is launched.

The identity classifies a Process Domain error value. A child may also print its own error text or exit nonzero without producing this identity. Native error details and exact message wording can vary by platform.

## Source code

- [Errors.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L187)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)
- [WASI provider: unsupported launch boundary](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
