# vix::files::Path::parent

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Declared in `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] std::optional<Path> parent() const;
```

Returns the parent portion of the path.

The parent Path, or std::nullopt when no parent portion is available.

A path consisting only of a filename may have no parent.

The returned `Path`, when present, owns its representation. This is lexical extraction; it does not inspect or open a parent directory. Separator handling follows the provider, so do not assume identical results for every spelling on POSIX and Windows.

## Example

Given a `Path path`:

```cpp
auto directory = path.parent();

if (directory)
{
    // The value owns the parent path text.
}
```

## Source code

- [Path.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Path.hpp#L371)
- [FilesPosix.cpp: POSIX extraction](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L209)
- [FilesWindows.cpp: Windows extraction](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L247)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Paths](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
