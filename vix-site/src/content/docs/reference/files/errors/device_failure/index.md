# vix::files::errors::device_failure

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto device_failure = ErrorIdentity::define<"vix.files">(28);
```

A filesystem device reported a failure.

Domain: `vix.files`. Code: `28`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A native device I/O error may leave partial effects or uncertain storage state. Treat the affected data and device as suspect.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Example

A device error from a read is separate from a successful zero-byte end-of-file result:

```cpp
std::array<std::byte, 256> buffer{};
auto read = file.read_some(buffer);

if (!read && read.error().identity() == vix::files::errors::device_failure)
{
    // Treat the read as failed; do not assume the storage is healthy.
}
```

Other native failures may carry a different identity. See [error handling](/docs/domains/files/error-handling/).

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L292)
- [FilesPosix.cpp: Posix translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L60)

## Related documentation

- [Files API reference](/docs/reference/files/)
