# vix::files::errors::invalid_utf8

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto invalid_utf8 = ErrorIdentity::define<"vix.files">(11);
```

Data contains an invalid UTF-8 sequence.

Relevant to operations requiring valid UTF-8 file content.

Domain: `vix.files`. Code: `11`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

`read_utf8()` reports this for invalid file content; `write_utf8()` rejects invalid supplied text before opening the destination. Use byte I/O when text interpretation is inappropriate.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L157)

## Related documentation

- [Files API reference](/docs/reference/files/)
