# vix::files::DirectoryEntry::type_hint

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryEntry](/docs/reference/files/types/directoryentry/)

Declared in `<vix/files/FileInfo.hpp>`

```cpp
[[nodiscard]] DirectoryEntryTypeHint type_hint() const noexcept
{
    return type_hint_;
}
```

Returns the entry's apparent filesystem type.

A DirectoryEntryTypeHint.

The hint may identify a regular file, directory, symbolic link, another type, or an unknown type.

Do not treat this hint as authoritative metadata. Use info() if an updated metadata lookup is needed.

The call returns a value without filesystem access. The hint can become stale because directory contents may change after enumeration. Concurrent assignment to the same entry requires synchronization.

## Example

Given a `DirectoryEntry entry`:

```cpp
if (entry.type_hint() == vix::files::DirectoryEntryTypeHint::regular)
{
    // Treat this as a hint, then inspect metadata if correctness depends on type.
}
```

## Source code

- [FileInfo.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/FileInfo.hpp#L351)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Directories](/docs/domains/files/directories/)
- [`DirectoryEntryTypeHint`](/docs/reference/files/enums/directoryentrytypehint/)
