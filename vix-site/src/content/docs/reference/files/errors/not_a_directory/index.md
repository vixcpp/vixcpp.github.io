# vix::files::errors::not_a_directory

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto not_a_directory = ErrorIdentity::define<"vix.files">(8);
```

The target is not a directory.

Domain: `vix.files`. Code: `8`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

Directory traversal, directory creation or native path resolution may report this identity. Inspect the required path components before retrying.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L128)
- [FilesPosix.cpp — Posix translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L50)
- [FilesWindows.cpp — Windows translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L65)

## Related documentation

- [Files API reference](/docs/reference/files/)
