# vix::files::errors::copy_failed

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto copy_failed = ErrorIdentity::define<"vix.files">(19);
```

Copying a file failed.

A failed copy may leave a partially written destination.

Domain: `vix.files`. Code: `19`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A copy can fail after changing the destination. The current implementation has identity and cleanup defects; inspect both objects before recovery.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L219)

## Related documentation

- [Files API reference](/docs/reference/files/)
