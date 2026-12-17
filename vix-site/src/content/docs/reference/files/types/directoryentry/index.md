# vix::files::DirectoryEntry

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryEntry](/docs/reference/files/types/directoryentry/)

Declared in `<vix/files/FileInfo.hpp>`

Public interface excerpt; inline bodies and private state are omitted.

```cpp
class DirectoryEntry
{
public:
    DirectoryEntry(Path path, DirectoryEntryTypeHint type_hint) noexcept;

    DirectoryEntry(const DirectoryEntry &) = default;

    DirectoryEntry(DirectoryEntry &&) noexcept = default;

    DirectoryEntry &operator=(const DirectoryEntry &) = default;

    DirectoryEntry &operator=(DirectoryEntry &&) noexcept = default;

    [[nodiscard]] const Path &path() const noexcept;
    [[nodiscard]] DirectoryEntryTypeHint type_hint() const noexcept;
};
```

Represents an entry discovered during directory iteration.

`DirectoryEntry` provides an owned path and an advisory type classification for a directory entry.

Entries are obtained through [`DirectoryIterator::next()`](/docs/reference/files/types/directoryiterator/next/). The entry owns no open filesystem handle and can outlive the iterator.

Each entry contains:

- A Path identifying the discovered entry.

- A DirectoryEntryTypeHint describing its apparent type.

**Type hints.** A type hint is intended for lightweight classification.

It does not guarantee that the entry still exists or that its type remains unchanged.

When a fresh metadata lookup is required, use [`vix::files::info()`](/docs/reference/files/functions/info/). A later lookup can still race with filesystem changes.

**Ownership.** DirectoryEntry owns its Path value.

It supports copying and moving independently of the directory iterator that produced it.

DirectoryEntry does not hold an open file handle.


## Public members

- [`DirectoryEntry`](/docs/reference/files/types/directoryentry/constructor/): Constructs a directory entry.
- [`operator=`](/docs/reference/files/types/directoryentry/assignment/): Copy-assigns a directory entry.
- [`path`](/docs/reference/files/types/directoryentry/path/): Returns the entry's filesystem path.
- [`type_hint`](/docs/reference/files/types/directoryentry/type_hint/): Returns the entry's apparent filesystem type.

## Example

Given a `DirectoryEntry entry` obtained from a directory iterator:

```cpp
const vix::files::Path &path = entry.path();
auto hint = entry.type_hint();
```

`path` borrows from `entry`. The hint is not a current metadata guarantee; use `info()` if the actual type matters. See [directories](/docs/domains/files/directories/).

## Source code

- [FileInfo.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L276)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Directories](/docs/domains/files/directories/)
