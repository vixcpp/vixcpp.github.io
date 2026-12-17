# vix::files::FileInfo::FileInfo

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [FileInfo](/docs/reference/files/types/fileinfo/)

Declared in `<vix/files/FileInfo.hpp>`

```cpp
FileInfo(FileType type,
         std::optional<std::uint64_t> size,
         std::optional<vix::WallInstant> last_modified) noexcept
    : type_(type),
      size_(size),
      last_modified_(last_modified)
{
}
```

Constructs filesystem metadata.

`type`: Type of the filesystem object. `size`: Optional size in bytes. `last_modified`: Optional modification timestamp.

std::nullopt indicates unavailable metadata.

Construction stores the three values directly and performs no filesystem query or consistency validation. A manually created `FileInfo` describes the values supplied by its caller; only an [`info()`](/docs/reference/files/functions/info/) result represents a filesystem observation. The object owns all stored values.

## Example

Represent a regular-file observation with no reported time:

```cpp
vix::files::FileInfo metadata{
    vix::files::FileType::regular,
    std::uint64_t{128},
    std::nullopt};
```

Include `<optional>` and `<cstdint>` for this fragment.

## Source code

- [FileInfo.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L139)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Metadata](/docs/domains/files/metadata/)
- [`FileInfo`](/docs/reference/files/types/fileinfo/)
- [`FileType`](/docs/reference/files/enums/filetype/)
- [`vix::WallInstant`](/docs/standard/time/)
