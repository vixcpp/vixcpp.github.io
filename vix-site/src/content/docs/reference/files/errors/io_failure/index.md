# vix::files::errors::io_failure

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto io_failure = ErrorIdentity::define<"vix.files">(29);
```

A filesystem input/output operation failed.

Identifies an I/O failure when the domain reports this general error identity.

Domain: `vix.files`. Code: `29`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A native failure without a more specific mapping may use this identity. Keep a general failure path rather than assuming a single native cause.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L302)

## Related documentation

- [Files API reference](/docs/reference/files/)
