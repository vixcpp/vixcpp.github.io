# vix::files::DirectoryEntryTypeHint

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Enumerations](/docs/reference/files/enums/)

Declared in `<vix/files/FileInfo.hpp>`

```cpp
enum class DirectoryEntryTypeHint
{
    regular,   ///< Entry appears to be a regular file.
    directory, ///< Entry appears to be a directory.
    symlink,   ///< Entry appears to be a symbolic link.
    other,     ///< Entry appears to have another type.
    unknown    ///< Entry type could not be determined.
};
```

Provides an approximate type for a directory entry.

Directory iteration may provide a type hint without performing a separate metadata lookup.

A hint is not authoritative and may be unavailable, incomplete, or outdated.

Use info() when current filesystem metadata is needed.

## Values

- <a id="regular"></a>`DirectoryEntryTypeHint::regular`: Entry appears to be a regular file. [Source](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/FileInfo.hpp#L60)
- <a id="directory"></a>`DirectoryEntryTypeHint::directory`: Entry appears to be a directory. [Source](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/FileInfo.hpp#L61)
- <a id="symlink"></a>`DirectoryEntryTypeHint::symlink`: Entry appears to be a symbolic link. [Source](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/FileInfo.hpp#L62)
- <a id="other"></a>`DirectoryEntryTypeHint::other`: Entry appears to have another type. [Source](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/FileInfo.hpp#L63)
- <a id="unknown"></a>`DirectoryEntryTypeHint::unknown`: Entry type could not be determined. [Source](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/FileInfo.hpp#L64)

## Example

A directory entry may have no usable type hint:

```cpp
if (entry.type_hint() == vix::files::DirectoryEntryTypeHint::unknown)
{
    auto metadata = vix::files::info(entry.path());
    // Check metadata before using the current filesystem information.
}
```

The separate [info()](/docs/reference/files/functions/info/) call can also fail or observe a changed entry.

## Source code

- [FileInfo.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/FileInfo.hpp#L58)

## Related documentation

- [Files API reference](/docs/reference/files/)
