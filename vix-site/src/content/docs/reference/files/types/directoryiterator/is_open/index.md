# vix::files::DirectoryIterator::is_open

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryIterator](/docs/reference/files/types/directoryiterator/)

Declared in `<vix/files/DirectoryIterator.hpp>`

```cpp
[[nodiscard]] bool is_open() const noexcept;
```

Checks whether the iterator is open.

true if the iterator owns an open directory traversal, false otherwise.

Returns false after close() or after ownership has been transferred to another iterator.

Reaching the end of iteration does not necessarily make is_open() return false.

This reports local resource ownership, not whether another entry remains or whether the next `next()` will succeed. Do not race this read with a concurrent close, move, or destruction of the same iterator.

## Example

```cpp
if (iterator.is_open())
{
    // The iterator still owns an open traversal resource.
}
```

## Source code

- [DirectoryIterator.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/DirectoryIterator.hpp#L205)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L375)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L433)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Directories](/docs/domains/files/directories/)
