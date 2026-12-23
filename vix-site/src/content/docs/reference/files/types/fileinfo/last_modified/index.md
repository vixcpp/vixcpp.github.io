# vix::files::FileInfo::last_modified

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [FileInfo](/docs/reference/files/types/fileinfo/)

Declared in `<vix/files/FileInfo.hpp>`

```cpp
[[nodiscard]] const std::optional<vix::WallInstant> &last_modified() const noexcept
{
    return last_modified_;
}
```

Returns the last modification timestamp.

Reference to the optional WallInstant.

The timestamp represents the filesystem object's last reported modification time.

Availability depends on the filesystem and platform.

The timestamp uses wall-clock time. It is not suitable for measuring elapsed execution time or enforcing deadlines.

The returned reference must not outlive the FileInfo object.

It must also not be retained across assignment or destruction of that object. The value is an observation, not a current-state guarantee. Windows can return a successful `info()` result with an absent modification time when that native query fails.

## Example

Given a `FileInfo metadata`:

```cpp
if (const auto& modified = metadata.last_modified())
{
    auto timestamp = *modified;
    // Use the recorded wall-clock time.
}
```

## Source code

- [FileInfo.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/FileInfo.hpp#L217)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Metadata](/docs/domains/files/metadata/)
- [`vix::WallInstant`](/docs/standard/time/)
