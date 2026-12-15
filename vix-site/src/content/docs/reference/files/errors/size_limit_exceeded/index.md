# vix::files::errors::size_limit_exceeded

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto size_limit_exceeded = ErrorIdentity::define<"vix.files">(10);
```

File data exceeds an allowed size limit.

Can occur when reading content with an explicit ReadLimit.

Domain: `vix.files`. Code: `10`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

`read_all()` and `read_utf8()` report this identity after accepted content would exceed `ReadLimit`. Increase the application limit deliberately or process bytes progressively.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L147)

## Related documentation

- [Files API reference](/docs/reference/files/)
