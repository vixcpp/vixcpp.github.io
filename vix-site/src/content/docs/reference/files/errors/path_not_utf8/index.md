# vix::files::errors::path_not_utf8

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto path_not_utf8 = ErrorIdentity::define<"vix.files">(5);
```

A path cannot be represented as valid UTF-8.

Relevant when converting a native filesystem path into UTF-8 text.

Domain: `vix.files`. Code: `5`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

Native path conversion or directory enumeration may report this identity when a name cannot be represented as UTF-8. Keep a native `Path` when possible; diagnostic `display()` text is not a round-trip form.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L104)

## Related documentation

- [Files API reference](/docs/reference/files/)
