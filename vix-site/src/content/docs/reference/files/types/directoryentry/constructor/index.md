# vix::files::DirectoryEntry::DirectoryEntry

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryEntry](/docs/reference/files/types/directoryentry/)

Declared in `<vix/files/FileInfo.hpp>`

```cpp
DirectoryEntry(Path path,
DirectoryEntryTypeHint type_hint) noexcept;
DirectoryEntry(const DirectoryEntry &) = default;
DirectoryEntry(DirectoryEntry &&) noexcept = default;
```

Constructs a directory entry.

`path`: Path of the discovered entry. `type_hint`: Apparent filesystem object type.

The supplied path is stored by value.

## Source code

- [FileInfo.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/FileInfo.hpp#L288)
- [FilesPosix.cpp — Posix implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L237)
- [FilesWindows.cpp — Windows implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L274)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Directories](/docs/domains/files/directories/)
- [`Path`](/docs/reference/files/types/path/)
- [`DirectoryEntry`](/docs/reference/files/types/directoryentry/)
- [`DirectoryEntryTypeHint`](/docs/reference/files/enums/directoryentrytypehint/)
