# vix::files::errors::not_a_directory

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto not_a_directory = ErrorIdentity::define<"vix.files">(8);
```

The target is not a directory.

Domain: `vix.files`. Code: `8`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

Directory traversal, directory creation or native path resolution may report this identity. Inspect the required path components before retrying.

`create_directories()` reports it when an existing component is not a directory. A native path operation may also report it when traversal encounters such a component. `exists()` can instead return `false` for `ENOTDIR` on POSIX, so absence checks do not establish that every parent component is a directory.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Example

Check directory creation before using the path as a directory:

```cpp
auto created = vix::files::create_directories(path);

if (!created && created.error().identity() == vix::files::errors::not_a_directory)
{
    // Inspect the existing path components.
}
```

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L128)
- [FilesPosix.cpp: Posix translation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L50)
- [FilesWindows.cpp: Windows translation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L65)
- [FilesPosix.cpp: directory creation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L340)

## Related documentation

- [Files API reference](/docs/reference/files/)
