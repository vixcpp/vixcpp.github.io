# vix::files::errors::remove_failed

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto remove_failed = ErrorIdentity::define<"vix.files">(17);
```

Removing a filesystem entry failed.

Domain: `vix.files`. Code: `17`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A removal can fail after other entries were removed. Inspect remaining entries; no rollback or secure erasure is provided.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L202)

## Related documentation

- [Files API reference](/docs/reference/files/)
