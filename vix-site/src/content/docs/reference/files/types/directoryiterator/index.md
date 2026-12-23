# vix::files::DirectoryIterator

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryIterator](/docs/reference/files/types/directoryiterator/)

Declared in `<vix/files/DirectoryIterator.hpp>`

```cpp
class DirectoryIterator
{
public:
    DirectoryIterator() = delete;

    DirectoryIterator(const DirectoryIterator&) = delete;

    DirectoryIterator& operator=(const DirectoryIterator&) = delete;

    DirectoryIterator(DirectoryIterator&&) noexcept;

    DirectoryIterator& operator=(DirectoryIterator&&) = delete;

    ~DirectoryIterator();

    [[nodiscard]] bool is_open() const noexcept;
    [[nodiscard]] vix::Result<std::optional<DirectoryEntry>> next();
    [[nodiscard]] vix::Result<void> close();

private:
    // Owning directory state and implementation access omitted from this excerpt.
};
```

Iterates over the entries of a directory.

DirectoryIterator provides sequential access to the immediate entries of a filesystem directory.

Create an iterator using [`vix::files::iterate()`](/docs/reference/files/functions/iterate/), then call [`next()`](/docs/reference/files/types/directoryiterator/next/) repeatedly to retrieve directory entries.

Each call to next() returns:

- A DirectoryEntry when an entry is available.

- std::nullopt when the directory is exhausted.

- An Error if directory iteration fails.

**Iteration behavior.** DirectoryIterator visits immediate directory entries.

It does not recursively traverse subdirectories. The special "." and ".." entries are skipped.

Entry ordering is not guaranteed.

Reaching the end of the directory does not automatically close the iterator.

**Entry information.** Each DirectoryEntry contains a path and a type hint.

The type hint may identify a regular file, directory, symbolic link, or another entry type.

Type hints are not authoritative filesystem metadata.

**Ownership.** DirectoryIterator exclusively owns its iteration state.

It cannot be copied or move-assigned, but it can be move-constructed.

The destructor releases any remaining resources.

**Error handling.** Operational failures are returned through [`vix::Result<T>`](/docs/standard/results-errors/).

Calling next() on a closed or moved-from iterator violates the contract and terminates the process.

**Resource lifetime.** Use close() to release resources explicitly and observe possible closing errors.

Otherwise, the destructor performs cleanup without reporting closing errors.

Directory contents may change during iteration. The iterator does not provide a stable snapshot.

**Thread safety.** Use one iterator instance through one coordinated sequence of `next()`, `close()`, and ownership transfer. The public interface establishes no concurrent `next()` or close contract for the same instance. A separate `DirectoryEntry` returned by `next()` owns its path independently. Destruction requires exclusive access to the iterator.


## Public members

- [`DirectoryIterator`](/docs/reference/files/types/directoryiterator/constructor/): Default construction is not supported.
- [`operator=`](/docs/reference/files/types/directoryiterator/assignment/): Copy assignment is not supported.
- [`~DirectoryIterator`](/docs/reference/files/types/directoryiterator/destructor/): Destroys the iterator and releases its resources.
- [`is_open`](/docs/reference/files/types/directoryiterator/is_open/): Checks whether the iterator is open.
- [`next`](/docs/reference/files/types/directoryiterator/next/): Retrieves the next directory entry.
- [`close`](/docs/reference/files/types/directoryiterator/close/): Closes the directory iterator.

## Example

Given an iterator returned by `iterate()`, distinguish exhaustion from an operational error:

```cpp
auto next = iterator.next();

if (!next)
{
    // Inspect next.error(); iteration failed.
}
else if (!next.value())
{
    // No entries remain. The iterator can still be open.
}
else
{
    const auto& entry = *next.value();
    // Inspect entry before calling next() again.
}
```

See [directories](/docs/domains/files/directories/) for a complete traversal.

## Source code

- [DirectoryIterator.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/DirectoryIterator.hpp#L132)
- [FilesPosix.cpp: POSIX traversal and close behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L364)
- [FilesWindows.cpp: Windows traversal and close behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L421)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Directories](/docs/domains/files/directories/)
