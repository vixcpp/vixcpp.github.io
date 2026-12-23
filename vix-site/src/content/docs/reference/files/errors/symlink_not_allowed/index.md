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

The current POSIX provider translates `ELOOP`; both providers also reject certain final symbolic links or reparse points explicitly for write opens, iteration, and copy destinations. The exact checks differ by operation and platform. This identity does not establish that every path component has been protected from link traversal.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Example

Treat a rejected write destination as a path-policy failure:

```cpp
auto opened = vix::files::open(
    path,
    vix::files::OpenOptions::create_or_truncate());

if (!opened && opened.error().identity() == vix::files::errors::symlink_not_allowed)
{
    // Choose a destination that satisfies this operation's link policy.
}
```

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L114)
- [FilesPosix.cpp: Posix translation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L49)
- [FilesWindows.cpp: final reparse-point check](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L342)

## Related documentation

- [Files API reference](/docs/reference/files/)
