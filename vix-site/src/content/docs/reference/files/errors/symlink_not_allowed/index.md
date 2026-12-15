# vix::files::errors::symlink_not_allowed

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto symlink_not_allowed = ErrorIdentity::define<"vix.files">(6);
```

A symbolic link is not allowed by the operation.

Indicates that the operation's symbolic-link policy prohibits the encountered link.

Domain: `vix.files`. Code: `6`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

Opening for writing, directory iteration or copying to a final link can report this identity. Resolve the application's path policy before retrying; a preliminary check does not prevent namespace races.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L114)
- [FilesPosix.cpp — Posix translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L49)

## Related documentation

- [Files API reference](/docs/reference/files/)
