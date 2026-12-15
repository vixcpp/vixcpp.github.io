# vix::files::errors::write_failed

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto write_failed = ErrorIdentity::define<"vix.files">(13);
```

A file write operation failed.

A failed write does not necessarily imply that no bytes were written.

Domain: `vix.files`. Code: `13`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A write may fail after earlier bytes changed the destination. Inspect or discard the partial destination according to application policy.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L174)

## Related documentation

- [Files API reference](/docs/reference/files/)
