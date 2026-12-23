# vix::files::errors::not_same_filesystem

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto not_same_filesystem = ErrorIdentity::define<"vix.files">(21);
```

Paths are located on different filesystems.

Relevant when an operation requires both paths to belong to the same filesystem.

Domain: `vix.files`. Code: `21`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

`rename_replace()` requires one filesystem. A copy followed by removal is a different, non-atomic workflow with distinct failure effects.

The POSIX implementation maps `EXDEV` explicitly for `rename_replace()`. Windows maps the corresponding native and standard filesystem errors. This identity reports a failed rename requirement, not a successful move between filesystems.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Example

Handle a rename that cannot cross a filesystem boundary:

```cpp
auto renamed = vix::files::rename_replace(
    source,
    destination,
    vix::files::RenameOptions::replace());

if (!renamed && renamed.error().identity() == vix::files::errors::not_same_filesystem)
{
    // Choose a different workflow if cross-filesystem transfer is required.
}
```

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L238)
- [FilesPosix.cpp: cross-filesystem rename](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L530)
- [FilesWindows.cpp: Windows translation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L69)
- [FilesWindows.cpp: Windows rename](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L576)

## Related documentation

- [Files API reference](/docs/reference/files/)
