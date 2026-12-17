# vix::files::FileInfo

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [FileInfo](/docs/reference/files/types/fileinfo/)

Declared in `<vix/files/FileInfo.hpp>`

Public interface excerpt; inline bodies and private state are omitted.

```cpp
class FileInfo
{
public:
    FileInfo(FileType type,
             std::optional<std::uint64_t> size,
             std::optional<vix::WallInstant> last_modified) noexcept;

    [[nodiscard]] FileType type() const noexcept;
    [[nodiscard]] const std::optional<std::uint64_t> &size() const noexcept;
    [[nodiscard]] const std::optional<vix::WallInstant> &last_modified() const noexcept;
};
```

Describes the metadata of a filesystem object.

FileInfo provides information about a file, directory, or another filesystem object.

It contains:

- The filesystem object type.

- An optional file size in bytes.

- An optional last modification timestamp.

Obtain a `FileInfo` observation using [`vix::files::info()`](/docs/reference/files/functions/info/), or construct a value directly from known metadata. Direct construction does not query or validate the filesystem.

**Optional metadata.** Some metadata may not be available for every filesystem object or platform.

Always check size() and last_modified() before accessing their values.

**Value semantics.** FileInfo stores its metadata by value. It does not own or keep a file open.

An `info()` result is a snapshot of metadata observed during the call, subject to the provider's separate native queries. Filesystem contents and attributes may change afterward. `FileInfo` itself owns no live resource. Its const accessors can be used on independent copies; synchronize reads with assignment to the same object.


## Public members

- [`FileInfo`](/docs/reference/files/types/fileinfo/constructor/): Constructs filesystem metadata.
- [`type`](/docs/reference/files/types/fileinfo/type/): Returns the filesystem object type.
- [`size`](/docs/reference/files/types/fileinfo/size/): Returns the optional file size.
- [`last_modified`](/docs/reference/files/types/fileinfo/last_modified/): Returns the last modification timestamp.

## Example

Given a `FileInfo metadata` value returned by `info()`, test the optional size before using it:

```cpp
if (const auto &size = metadata.size())
{
    std::uint64_t bytes = *size;
}
```

The returned reference borrows the optional owned by `metadata`; do not retain it beyond that object's lifetime. See [metadata](/docs/domains/files/metadata/).

## Source code

- [FileInfo.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L126)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Metadata](/docs/domains/files/metadata/)
