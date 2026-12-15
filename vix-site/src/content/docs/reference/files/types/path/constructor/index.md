# vix::files::Path::Path

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Declared in `<vix/files/Path.hpp>`

```cpp
Path() = delete;

Path(const Path &);

Path(Path &&) noexcept;
```

Default construction is deleted. Use [`from_utf8()`](/docs/reference/files/types/path/from_utf8/) to create a path from validated UTF-8 text, or obtain one from Files operations. Copy construction makes an independent path value; move construction transfers its representation and is `noexcept`. Neither constructor queries the filesystem.

## Example

Given a valid `Path path`:

```cpp
vix::files::Path copy{path};
```

## Source code

- [Path.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Path.hpp#L100)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L149)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L201)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Paths](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
