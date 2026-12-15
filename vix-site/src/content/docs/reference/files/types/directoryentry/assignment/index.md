# vix::files::DirectoryEntry::operator=

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryEntry](/docs/reference/files/types/directoryentry/)

Declared in `<vix/files/FileInfo.hpp>`

```cpp
DirectoryEntry &operator=(const DirectoryEntry &) = default;

DirectoryEntry &operator=(DirectoryEntry &&) noexcept = default;
```

Copy assignment replaces the stored path and type hint with the source values. Move assignment transfers them. Both overloads return a reference to the assigned entry and perform no filesystem access. Do not concurrently assign or read the same entry without synchronization.

A moved-from source remains a valid C++ object, but its path value should not be used as a discovered entry without assigning a new one.

## Example

Given two `DirectoryEntry` values:

```cpp
entry = other;
auto hint = entry.type_hint();
```

## Source code

- [FileInfo.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/FileInfo.hpp#L306)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Directories](/docs/domains/files/directories/)
- [`DirectoryEntry`](/docs/reference/files/types/directoryentry/)
