# vix::process::errors::invalid_argument

**Header:** `<vix/process/Errors.hpp>` · **Domain:** `vix.process` · **Code:** `4`

```cpp
inline constexpr auto invalid_argument = ErrorIdentity::define<"vix.process">(4);
```

An executable selector or child argument failed validation. An empty executable path, an invalid `search_path()` name, invalid UTF-8, or an embedded NUL can produce this identity. Windows also uses it when the constructed command line exceeds its native limit. Constructing a [`ProcessSpec`](/docs/reference/process/types/processspec/) does not itself resolve the executable.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic code. The associated `Error` may carry an operating-system code or more context. Match the identity to classify the failure; do not match incidental message text.

## Handling

Pass a valid UTF-8 executable name or argument without embedded NUL. `search_path()` requires a basename without directory separators; use `path()` for a path. On Windows, reduce an overlong command line.

## Example

Check validation before constructing a process specification:

```cpp
auto executable = vix::process::Executable::search_path(program_name);
if (!executable)
{
    if (executable.error().identity() == vix::process::errors::invalid_argument)
    {
        // program_name is not a valid search name.
    }
}
```

Here `program_name` is a `std::string_view`. A valid search name is still subject to resolution when the process is spawned.

The identity classifies a Process Domain error value. A child may also print its own error text or exit nonzero without producing this identity. Native error details and exact message wording can vary by platform.

## Source code

- [Errors.hpp: public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Errors.hpp#L147)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)
- [WASI provider: unsupported launch boundary](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Troubleshooting](/docs/domains/process/troubleshooting/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
