# vix::files::File::File

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Declared in `<vix/files/File.hpp>`

```cpp
File() = delete;

File(const File &) = delete;

File(File &&) noexcept;
```

Default and copy construction are deleted. Obtain a `File` through [`vix::files::open()`](/docs/reference/files/functions/open/) or another operation that returns one. Move construction transfers the native descriptor and associated access, disposition, append, and saved close-error state. The source then has no open descriptor; `is_open()` returns `false` on it.

## Example

Given an open `File file`:

```cpp
vix::files::File owner{std::move(file)};
```

Include `<utility>` for `std::move`. Use `owner` for subsequent file operations.

## Source code

- [File.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/File.hpp#L131)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L239)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L277)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Resource ownership](/docs/domains/files/resource-ownership/)
- [`File`](/docs/reference/files/types/file/)
