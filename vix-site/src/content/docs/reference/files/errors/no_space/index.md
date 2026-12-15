# vix::files::errors::no_space

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto no_space = ErrorIdentity::define<"vix.files">(23);
```

The filesystem has insufficient free space.

Domain: `vix.files`. Code: `23`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A write or creation may have partial effects before storage exhaustion is reported. Free capacity and inspect the destination before retrying.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L252)
- [FilesPosix.cpp — Posix translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L53)
- [FilesWindows.cpp — Windows translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L45)
- [FilesWindows.cpp — Windows translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L67)
- [FilesWindows.cpp — Windows translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L85)

## Related documentation

- [Files API reference](/docs/reference/files/)
