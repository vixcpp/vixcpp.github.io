# vix::files::DirectoryEntry

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryEntry](/docs/reference/files/types/directoryentry/)

Declared in `<vix/files/FileInfo.hpp>`

```cpp
class DirectoryEntry;
```

Represents an entry discovered during directory iteration.

DirectoryEntry provides the path and an optional-quality type classification for a directory entry.

Entries are obtained through DirectoryIterator::next().

Each entry contains:

- A Path identifying the discovered entry.

- A DirectoryEntryTypeHint describing its apparent type.

**Type hints.** A type hint is intended for lightweight classification.

It does not guarantee that the entry still exists or that its type remains unchanged.

When a definitive metadata lookup is required, use vix::files::info().

**Ownership.** DirectoryEntry owns its Path value.

It supports copying and moving independently of the directory iterator that produced it.

DirectoryEntry does not hold an open file handle.


## Public members

- [`DirectoryEntry`](/docs/reference/files/types/directoryentry/constructor/) — Constructs a directory entry.
- [`operator=`](/docs/reference/files/types/directoryentry/assignment/) — Copy-assigns a directory entry.
- [`path`](/docs/reference/files/types/directoryentry/path/) — Returns the entry's filesystem path.
- [`type_hint`](/docs/reference/files/types/directoryentry/type_hint/) — Returns the entry's apparent filesystem type.

## Source code

- [FileInfo.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/FileInfo.hpp#L276)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Directories](/docs/domains/files/directories/)
