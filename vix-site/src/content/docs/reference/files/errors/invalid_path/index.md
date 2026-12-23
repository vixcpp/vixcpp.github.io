# vix::files::errors::invalid_path

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto invalid_path = ErrorIdentity::define<"vix.files">(4);
```

A supplied filesystem path is invalid.

The path cannot be accepted for the requested operation.

Domain: `vix.files`. Code: `4`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

Path conversion or a provider may reject the supplied path. Validate the path and target rules before retrying.

`Path::from_utf8()` rejects embedded NUL bytes on both providers. Directory iteration rejects an empty path. Windows can also report this identity when UTF-8 cannot be converted to a native path. Invalid UTF-8 in a path has the separate [`path_not_utf8`](/docs/reference/files/errors/path_not_utf8/) identity.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Example

Check a path conversion before passing the value to a filesystem operation:

```cpp
auto path = vix::files::Path::from_utf8(name);

if (!path && path.error().identity() == vix::files::errors::invalid_path)
{
    // Reject this path input.
}
```

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L94)
- [FilesWindows.cpp: Windows translation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L46)
- [FilesPosix.cpp: path conversion](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L160)
- [FilesWindows.cpp: path conversion](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L212)

## Related documentation

- [Files API reference](/docs/reference/files/)
