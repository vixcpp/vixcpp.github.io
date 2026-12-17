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

The supplied `Path` is stored by value, so the resulting entry owns its path independently of the caller and of any iterator. The type hint is copied. Copy and move construction preserve the values without accessing the filesystem. `DirectoryEntry` has no default constructor in its public interface.

## Example

Given a valid `Path path`:

```cpp
vix::files::DirectoryEntry entry{
    path,
    vix::files::DirectoryEntryTypeHint::regular};
```

## Source code

- [FileInfo.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L288)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L237)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L274)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Directories](/docs/domains/files/directories/)
- [`Path`](/docs/reference/files/types/path/)
- [`DirectoryEntry`](/docs/reference/files/types/directoryentry/)
- [`DirectoryEntryTypeHint`](/docs/reference/files/enums/directoryentrytypehint/)
