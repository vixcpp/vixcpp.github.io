# vix::files::DirectoryIterator::close

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryIterator](/docs/reference/files/types/directoryiterator/)

Declared in `<vix/files/DirectoryIterator.hpp>`

```cpp
[[nodiscard]] vix::Result<void> close();
```

Closes the directory iterator.

Success if closing completes, or an Error if native closing fails.

Releases the resources associated with the directory traversal.

Closing is idempotent for a valid iterator:

- The first call releases its resources.

- Subsequent calls succeed if no previous closing error was recorded.

- A recorded closing error is preserved.

After closing, is_open() returns false.

The iterator must retain valid ownership state.

Calling close() on a moved-from iterator violates the contract and terminates the process.

Calling next() after close() violates the iterator contract.

Explicitly closing an iterator allows applications to observe closing failures that a destructor cannot report.

Close requires exclusive access to this iterator. Do not call it concurrently with `next()`, another `close()`, a move, or destruction. It does not change or remove filesystem entries. A returned error still leaves the iterator locally closed; repeated close returns the recorded error.

## Example

```cpp
auto closed = iterator.close();

if (!closed)
{
    // Preserve closed.error() for reporting.
}
```

## Source code

- [DirectoryIterator.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/DirectoryIterator.hpp#L314)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L376)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L434)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Directories](/docs/domains/files/directories/)
- [`vix::Result`](/docs/standard/results-errors/)
