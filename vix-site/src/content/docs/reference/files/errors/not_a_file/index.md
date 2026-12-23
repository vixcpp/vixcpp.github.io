# vix::files::errors::not_a_file

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto not_a_file = ErrorIdentity::define<"vix.files">(7);
```

The target is not an expected file.

Domain: `vix.files`. Code: `7`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

Opening or copying a source that is not a regular file may report this identity. Select a regular file or a different operation.

`open()` checks that a successfully opened descriptor refers to a regular file. The native translation also maps `EISDIR` on POSIX and matching filesystem errors on Windows to this identity. The check does not turn a nonregular resource into a usable `File`.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Example

Check the result of opening an existing file:

```cpp
auto opened = vix::files::open(
    path,
    vix::files::OpenOptions::existing(vix::files::FileAccess::read));

if (!opened && opened.error().identity() == vix::files::errors::not_a_file)
{
    // Select a regular file for this operation.
}
```

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L121)
- [FilesPosix.cpp: Posix translation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L51)
- [FilesWindows.cpp: Windows translation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L66)
- [FilesPosix.cpp: regular-file check](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L310)

## Related documentation

- [Files API reference](/docs/reference/files/)
