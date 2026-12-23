# vix::files::errors::remove_failed

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto remove_failed = ErrorIdentity::define<"vix.files">(17);
```

Removing a filesystem entry failed.

Domain: `vix.files`. Code: `17`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A removal can fail after other entries were removed. Inspect remaining entries; no rollback or secure erasure is provided.

`remove_file()`, `remove_directory()`, and `remove_tree()` can use this identity as an operation-specific fallback. A recognized native condition can receive a more specific identity. A recursive removal is especially important to inspect after failure because earlier descendants may already be gone.

## Example

Check the result of a recursive removal before assuming the tree is absent:

```cpp
auto removed = vix::files::remove_tree(
    path,
    vix::files::RemoveTreeOptions::require_existing());

if (!removed && removed.error().identity() == vix::files::errors::remove_failed)
{
    // Inspect any remaining entries before deciding how to recover.
}
```

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L202)
- [FilesPosix.cpp: recursive removal](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L429)
- [FilesWindows.cpp: removal operations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L480)

## Related documentation

- [Files API reference](/docs/reference/files/)
