# vix::files::errors::rename_failed

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto rename_failed = ErrorIdentity::define<"vix.files">(18);
```

Renaming a filesystem entry failed.

Domain: `vix.files`. Code: `18`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A native rename can fail without a portable atomicity guarantee. Inspect both names before deciding whether to retry.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L209)

## Related documentation

- [Files API reference](/docs/reference/files/)
