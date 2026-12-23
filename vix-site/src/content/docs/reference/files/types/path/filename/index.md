# vix::files::Path::filename

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Declared in `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] std::optional<Path> filename() const;
```

Returns the filename portion of the path.

The final filename component, or std::nullopt if none is available.

The filename is returned as a Path, not as a string.

Use to_utf8() to obtain UTF-8 text.

The returned `Path` owns the component, so it can outlive the original path. Extraction is lexical and does not query the filesystem. The current POSIX provider ignores trailing `/` separators while finding the last component; the Windows provider uses `std::filesystem::path::filename()`, whose trailing-separator behavior can differ. Do not infer that the named file exists from a returned component.

## Example

Given a `Path path`:

```cpp
auto component = path.filename();

if (component)
{
    auto text = component->to_utf8();
    // Check text before using the filename.
}
```

## Source code

- [Path.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Path.hpp#L400)
- [FilesPosix.cpp: POSIX extraction](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L218)
- [FilesWindows.cpp: Windows extraction](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L251)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Paths](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
