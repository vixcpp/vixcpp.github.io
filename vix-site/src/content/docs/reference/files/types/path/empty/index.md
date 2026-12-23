# vix::files::Path::empty

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Declared in `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] bool empty() const noexcept;
```

Checks whether the path is empty.

true if the stored path contains no characters, false otherwise.

An empty path is not the same as the current directory represented by ".".

The method inspects only the stored path representation and performs no filesystem operation. It does not establish whether any filesystem entry exists. An empty path can be constructed with `from_utf8("")`; individual operations may reject it.

## Example

```cpp
auto path = vix::files::Path::from_utf8("");

if (path && path.value().empty())
{
    // This value contains no path characters.
}
```

## Source code

- [Path.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Path.hpp#L240)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L172)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L225)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Paths](/docs/domains/files/paths/)
