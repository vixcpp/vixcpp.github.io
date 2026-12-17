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

`next()` is synchronous and may block on native directory work. Each successful entry is returned as an owning `DirectoryEntry` value. A failed `Result` is not the same as a successful `std::nullopt`; keep the iterator's error path separate from normal exhaustion. Do not call `next()` concurrently on the same iterator or race it with close, move, or destruction.

## Example

```cpp
auto result = iterator.next();

if (!result)
{
    // Handle an iteration error.
}
else if (!result.value())
{
    // End of directory; close() is still needed to observe a close error.
}
else
{
    auto entry = result.take();
    // The DirectoryEntry owns its path value.
}
```

## Source code

- [DirectoryIterator.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/DirectoryIterator.hpp#L265)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L390)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L442)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Directories](/docs/domains/files/directories/)
- [`DirectoryEntry`](/docs/reference/files/types/directoryentry/)
- [`vix::Result`](/docs/standard/results-errors/)
