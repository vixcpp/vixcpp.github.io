# vix::files::errors::close_failed

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto close_failed = ErrorIdentity::define<"vix.files">(14);
```

Closing a filesystem resource failed.

Domain: `vix.files`. Code: `14`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

Explicit closure can report a native error after the wrapper has released ownership. The same `File` cannot retry closing the descriptor.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L181)

## Related documentation

- [Files API reference](/docs/reference/files/)
