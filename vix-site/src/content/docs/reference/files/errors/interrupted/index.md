# vix::files::errors::interrupted

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto interrupted = ErrorIdentity::define<"vix.files">(27);
```

A filesystem operation was interrupted.

This identity does not represent Vix cancellation completion.

Domain: `vix.files`. Code: `27`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A native operation was interrupted. Files does not automatically retry POSIX reads or writes; decide at the individual operation boundary whether retrying is safe.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L285)
- [FilesPosix.cpp — Posix translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L59)

## Related documentation

- [Files API reference](/docs/reference/files/)
