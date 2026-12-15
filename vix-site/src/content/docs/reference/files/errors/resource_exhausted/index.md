# vix::files::errors::resource_exhausted

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto resource_exhausted = ErrorIdentity::define<"vix.files">(22);
```

A required system resource is exhausted.

Domain: `vix.files`. Code: `22`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

Native handle or descriptor exhaustion may prevent opening or traversal. Release owned resources and apply an application-defined concurrency limit.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L245)
- [FilesPosix.cpp — Posix translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L52)
- [FilesWindows.cpp — Windows translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L44)
- [FilesWindows.cpp — Windows translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L84)

## Related documentation

- [Files API reference](/docs/reference/files/)
