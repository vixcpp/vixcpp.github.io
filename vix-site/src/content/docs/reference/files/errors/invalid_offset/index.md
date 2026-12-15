# vix::files::errors::invalid_offset

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto invalid_offset = ErrorIdentity::define<"vix.files">(9);
```

A requested file offset is invalid.

Relevant to file positioning and seeking operations.

Domain: `vix.files`. Code: `9`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

`File::seek()` can report this identity for a rejected position. Check offset arithmetic and native range; keep the old position assumption only after checking the result.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L137)

## Related documentation

- [Files API reference](/docs/reference/files/)
