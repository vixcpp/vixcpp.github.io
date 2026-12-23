# vix::files::Path::from_utf8

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Declared in `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] static vix::Result<Path> from_utf8(std::string_view value);
```

Creates a path from UTF-8 text.

`value`: UTF-8 encoded path string.

A Path on success, or an Error if the supplied path cannot be accepted.

The input must contain valid UTF-8 and must not contain embedded NUL characters.

On Windows, the path must also be convertible to the native Windows path representation.

An empty string is accepted.

This function does not check whether the path exists.

The input view is borrowed only for the call; the returned `Path` owns its representation. This is a lexical construction step, not a permission, existence, or containment check. An embedded NUL is reported as [`invalid_path`](/docs/reference/files/errors/invalid_path/); invalid UTF-8 is reported as [`path_not_utf8`](/docs/reference/files/errors/path_not_utf8/). The eventual filesystem operation can still fail.

## Example

```cpp
auto parsed = vix::files::Path::from_utf8("notes/report.txt");

if (parsed)
{
    vix::files::Path path = parsed.take();
    // The value owns its path text; no filesystem access has occurred.
}
```

## Source code

- [Path.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Path.hpp#L170)
- [FilesPosix.cpp: POSIX validation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L160)
- [FilesWindows.cpp: Windows validation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L212)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Paths](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
- [`vix::Result`](/docs/standard/results-errors/)
