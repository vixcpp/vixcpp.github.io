# vix::files::FileInfo::size

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [FileInfo](/docs/reference/files/types/fileinfo/)

Declared in `<vix/files/FileInfo.hpp>`

```cpp
[[nodiscard]] const std::optional<std::uint64_t> &size() const noexcept
{
return size_;
}
```

Returns the optional file size.

Reference to the optional size in bytes.

File size is available for supported regular files. It may be unavailable for directories or other filesystem objects.

An absent size does not mean the file is empty.

The returned reference is valid while the FileInfo object remains alive and unchanged.

## Source code

- [FileInfo.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/FileInfo.hpp#L182)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Metadata](/docs/domains/files/metadata/)
