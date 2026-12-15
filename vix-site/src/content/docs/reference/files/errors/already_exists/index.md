# vix::files::errors::already_exists

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto already_exists = ErrorIdentity::define<"vix.files">(2);
```

A filesystem entry already exists.

Typically relevant when an operation requires creating a new destination.

Domain: `vix.files`. Code: `2`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

Exclusive creation can report this identity. Choose another name or handle the existing entry according to application policy; a preliminary existence check cannot reserve it.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L78)
- [FilesPosix.cpp — Posix translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L44)
- [FilesWindows.cpp — Windows translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L42)
- [FilesWindows.cpp — Windows translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L63)
- [FilesWindows.cpp — Windows translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L82)

## Related documentation

- [Files API reference](/docs/reference/files/)
