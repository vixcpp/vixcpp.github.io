# vix::files::errors::read_failed

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto read_failed = ErrorIdentity::define<"vix.files">(12);
```

A file read operation failed.

Domain: `vix.files`. Code: `12`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A read may fail after earlier successful transfers. Retain application progress and decide whether retrying is appropriate.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L164)

## Related documentation

- [Files API reference](/docs/reference/files/)
