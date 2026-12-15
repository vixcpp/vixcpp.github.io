# vix::files::errors::not_same_filesystem

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto not_same_filesystem = ErrorIdentity::define<"vix.files">(21);
```

Paths are located on different filesystems.

Relevant when an operation requires both paths to belong to the same filesystem.

Domain: `vix.files`. Code: `21`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

`rename_replace()` requires one filesystem. A copy followed by removal is a different, non-atomic workflow with distinct failure effects.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L238)
- [FilesWindows.cpp — Windows translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L69)
- [FilesWindows.cpp — Windows translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L86)

## Related documentation

- [Files API reference](/docs/reference/files/)
