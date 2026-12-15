# vix::files::errors::flush_failed

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto flush_failed = ErrorIdentity::define<"vix.files">(15);
```

Flushing file data failed.

Domain: `vix.files`. Code: `15`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

`File::flush()` can report failure of a native synchronization request. Durability is not established; the file remains open for the caller to close.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L188)

## Related documentation

- [Files API reference](/docs/reference/files/)
