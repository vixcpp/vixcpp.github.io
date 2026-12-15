# vix::files::File::File

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Declared in `<vix/files/File.hpp>`

```cpp
File() = delete;
File(const File &) = delete;
File(File &&) noexcept;
```

Default construction is not supported.

Obtain a File using vix::files::open().

## Source code

- [File.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/File.hpp#L131)
- [FilesPosix.cpp — Posix implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L239)
- [FilesWindows.cpp — Windows implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L277)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Resource ownership](/docs/domains/files/resource-ownership/)
- [`File`](/docs/reference/files/types/file/)
