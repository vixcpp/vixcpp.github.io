# vix::files::DirectoryIterator::next

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryIterator](/docs/reference/files/types/directoryiterator/)

Declared in `<vix/files/DirectoryIterator.hpp>`

```cpp
[[nodiscard]] vix::Result<std::optional<DirectoryEntry>> next();
```

Retrieves the next directory entry.

A Result containing:

- A DirectoryEntry when an entry is available.

- std::nullopt when iteration is complete.

- An Error if iteration fails.

Advances through the directory and returns one entry at a time.

The returned entry contains its filesystem path and an approximate type classification.

The "." and ".." entries are excluded.

The iterator must be open.

Calling next() on a closed or moved-from iterator terminates the process.

A successful end-of-directory result is not an error and does not automatically close the iterator.

Entry ordering is platform-dependent.

## Source code

- [DirectoryIterator.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/DirectoryIterator.hpp#L265)
- [FilesPosix.cpp — Posix implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L390)
- [FilesWindows.cpp — Windows implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L442)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Directories](/docs/domains/files/directories/)
- [`DirectoryEntry`](/docs/reference/files/types/directoryentry/)
- [`vix::Result`](/docs/standard/results-errors/)
