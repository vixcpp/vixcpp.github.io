# vix::files::errors::read_only_filesystem

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto read_only_filesystem = ErrorIdentity::define<"vix.files">(24);
```

The filesystem does not permit modification.

The target filesystem is read-only.

Domain: `vix.files`. Code: `24`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A modification was refused by a read-only filesystem. Select writable storage or change the deployment configuration.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Source code

- [Errors.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L261)
- [FilesPosix.cpp — Posix translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L54)

## Related documentation

- [Files API reference](/docs/reference/files/)
