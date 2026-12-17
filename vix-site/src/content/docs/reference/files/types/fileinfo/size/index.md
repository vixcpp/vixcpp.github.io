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

It becomes unsuitable to retain across assignment or destruction of the same object. `info()` currently supplies size for regular files when available; the stored value is an observation and can become stale immediately. A manually constructed `FileInfo` can contain any optional size value.

## Example

Given a `FileInfo metadata`:

```cpp
if (const auto& size = metadata.size())
{
    std::uint64_t bytes = *size;
    // Use the recorded byte count.
}
```

Include `<cstdint>` for this fragment.

## Source code

- [FileInfo.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L182)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Metadata](/docs/domains/files/metadata/)
