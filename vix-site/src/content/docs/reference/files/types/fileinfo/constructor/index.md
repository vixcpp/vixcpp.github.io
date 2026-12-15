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

## Source code

- [FileInfo.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/FileInfo.hpp#L139)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Metadata](/docs/domains/files/metadata/)
- [`FileInfo`](/docs/reference/files/types/fileinfo/)
- [`FileType`](/docs/reference/files/enums/filetype/)
- [`vix::WallInstant`](/docs/standard/time/)
