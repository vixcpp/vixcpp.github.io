# vix::files::errors::invalid_path

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto invalid_path = ErrorIdentity::define<"vix.files">(4);
```

A supplied filesystem path is invalid.

The path cannot be accepted for the requested operation.

Domain: `vix.files`. Code: `4`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

Path conversion or a provider may reject the supplied path. Validate the path and target rules before retrying.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L94)
- [FilesWindows.cpp — Windows translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L46)

## Related documentation

- [Files API reference](/docs/reference/files/)
