# vix::files::Path::extension

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Declared in `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] std::optional<Path> extension() const;
```

Returns the filename extension.

The extension as a Path, or std::nullopt when no extension exists.

The extension includes its leading dot.

A leading dot alone does not necessarily indicate a filename extension.

Extension extraction is lexical and does not inspect file contents.

The returned `Path` owns the extracted suffix. A filename beginning with a single dot, such as `.profile`, has no extension in the current providers; a trailing dot may itself be returned as an extension. Neither a suffix nor its absence proves a file format or content type. The method does not access the filesystem.

## Example

Given a `Path path`:

```cpp
auto suffix = path.extension();

if (suffix)
{
    auto text = suffix->to_utf8();
    // Check text before using the suffix.
}
```

## Source code

- [Path.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Path.hpp#L433)
- [FilesPosix.cpp: POSIX extraction](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L227)
- [FilesWindows.cpp: Windows extraction](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L259)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Paths](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
