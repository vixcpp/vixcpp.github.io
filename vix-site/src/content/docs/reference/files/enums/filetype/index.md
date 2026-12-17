# vix::files::FileType

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Enumerations](/docs/reference/files/enums/)

Declared in `<vix/files/FileInfo.hpp>`

```cpp
enum class FileType
{
    regular,   ///< A regular file.
    directory, ///< A directory.
    other      ///< Another filesystem object type.
};
```

Classifies a filesystem object.

Used by FileInfo to identify the general type of a filesystem object.

## Values

- <a id="regular"></a>`FileType::regular`: A regular file. [Source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L38)
- <a id="directory"></a>`FileType::directory`: A directory. [Source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L39)
- <a id="other"></a>`FileType::other`: Another filesystem object type. [Source](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L40)

## Example

Check the type returned with a metadata result before assuming a size is available:

```cpp
if (metadata.type() == vix::files::FileType::regular && metadata.size())
{
    const auto bytes = *metadata.size();
    // Use the observed size; the file may change afterward.
}
```

[FileInfo](/docs/reference/files/types/fileinfo/) is a metadata snapshot, not a lock on the filesystem object.

## Source code

- [FileInfo.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/FileInfo.hpp#L36)

## Related documentation

- [Files API reference](/docs/reference/files/)
