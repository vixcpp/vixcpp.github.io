# vix::files::errors::not_a_file

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto not_a_file = ErrorIdentity::define<"vix.files">(7);
```

The target is not an expected file.

Domain: `vix.files`. Code: `7`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

Opening or copying a source that is not a regular file may report this identity. Select a regular file or a different operation.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L121)
- [FilesPosix.cpp — Posix translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L51)
- [FilesWindows.cpp — Windows translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L66)

## Related documentation

- [Files API reference](/docs/reference/files/)
