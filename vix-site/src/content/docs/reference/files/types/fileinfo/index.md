# vix::files::FileInfo

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [FileInfo](/docs/reference/files/types/fileinfo/)

Declared in `<vix/files/FileInfo.hpp>`

```cpp
class FileInfo;
```

Describes the metadata of a filesystem object.

FileInfo provides information about a file, directory, or another filesystem object.

It contains:

- The filesystem object type.

- An optional file size in bytes.

- An optional last modification timestamp.

Obtain FileInfo using vix::files::info().

**Optional metadata.** Some metadata may not be available for every filesystem object or platform.

Always check size() and last_modified() before accessing their values.

**Value semantics.** FileInfo stores its metadata by value. It does not own or keep a file open.

FileInfo is a snapshot of metadata. Filesystem contents and attributes may change after the information is obtained.


## Public members

- [`FileInfo`](/docs/reference/files/types/fileinfo/constructor/) — Constructs filesystem metadata.
- [`type`](/docs/reference/files/types/fileinfo/type/) — Returns the filesystem object type.
- [`size`](/docs/reference/files/types/fileinfo/size/) — Returns the optional file size.
- [`last_modified`](/docs/reference/files/types/fileinfo/last_modified/) — Returns the last modification timestamp.

## Source code

- [FileInfo.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/FileInfo.hpp#L126)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Metadata](/docs/domains/files/metadata/)
