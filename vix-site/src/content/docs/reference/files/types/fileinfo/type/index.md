# vix::files::FileInfo::type

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [FileInfo](/docs/reference/files/types/fileinfo/)

Declared in `<vix/files/FileInfo.hpp>`

```cpp
[[nodiscard]] FileType type() const noexcept
{
    return type_;
}
```

Returns the filesystem object type.

The FileType classification.

The method returns the stored [`FileType`](/docs/reference/files/enums/filetype/) by value and performs no filesystem query. An `info()` result reflects a past observation; the object at the path can change afterward. Concurrent assignment and reading of one `FileInfo` object require synchronization.

## Example

Given a `FileInfo metadata`:

```cpp
if (metadata.type() == vix::files::FileType::regular)
{
    // This value records a regular-file classification.
}
```

## Source code

- [FileInfo.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L153)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Metadata](/docs/domains/files/metadata/)
- [`FileType`](/docs/reference/files/enums/filetype/)
