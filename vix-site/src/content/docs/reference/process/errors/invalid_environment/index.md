# vix::process::errors::invalid_environment

**Header:** `<vix/process/Errors.hpp>` · **Domain:** `vix.process` · **Code:** `5`

```cpp
inline constexpr auto invalid_environment = ErrorIdentity::define<"vix.process">(5);
```

An environment name or value failed validation or could not be converted for native process creation. A name must be nonempty UTF-8 without `=` or NUL. A value may be empty but must be UTF-8 without NUL. On Windows, conversion to UTF-16 can also fail.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic code. The associated `Error` may carry an operating-system code or more context. Match the identity to classify the failure; do not match incidental message text.

## Handling

Use a nonempty UTF-8 variable name without `=` or NUL and a UTF-8 value without NUL. An empty value is allowed; an empty name is not.

## Example

[`Environment::with()`](/docs/reference/process/types/environment/) returns a new environment value on success; the original remains available:

```cpp
auto configured = environment.with(name, value);
if (!configured)
{
    if (configured.error().identity() == vix::process::errors::invalid_environment)
    {
        // Correct the supplied name or value before spawning.
    }
}
```

Here `environment` is a `vix::process::Environment`, and `name` and `value` are `std::string_view` values. A valid overlay does not establish that later process creation will succeed.

The identity classifies a Process Domain error value. A child may also print its own error text or exit nonzero without producing this identity. Native error details and exact message wording can vary by platform.

## Source code

- [Errors.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Errors.hpp#L167)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)
- [WASI provider: unsupported launch boundary](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
