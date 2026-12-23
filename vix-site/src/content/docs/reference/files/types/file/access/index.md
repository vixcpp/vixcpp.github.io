# vix::files::File::access

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Declared in `<vix/files/File.hpp>`

```cpp
[[nodiscard]] FileAccess access() const noexcept;
```

Returns the file's configured access mode.

The FileAccess selected when opening the file.

The file must be open.

Calling access() on a closed or moved-from File terminates the process.

The call does not query the operating system or verify that the underlying file still exists. The returned [`FileAccess`](/docs/reference/files/enums/fileaccess/) is the mode selected at open time. Do not race it with a close, move, or destruction of the same object.

## Example

Given an open `File file`:

```cpp
if (file.access() == vix::files::FileAccess::read)
{
    // This handle was opened for reading.
}
```

## Source code

- [File.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/File.hpp#L209)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L251)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L284)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Resource ownership](/docs/domains/files/resource-ownership/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
