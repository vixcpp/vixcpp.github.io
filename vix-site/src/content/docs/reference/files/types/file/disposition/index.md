# vix::files::File::disposition

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Declared in `<vix/files/File.hpp>`

```cpp
[[nodiscard]] OpenDisposition disposition() const noexcept;
```

Returns the file's opening disposition.

The OpenDisposition used to open the file.

The file must be open.

Calling disposition() on a closed or moved-from File terminates the process.

The return value is the [`OpenDisposition`](/docs/reference/files/enums/opendisposition/) supplied at open time. It does not query the current filesystem state or prove that the file still exists under the same path. Do not race the call with close, move, or destruction of the same object.

## Example

Given an open `File file`:

```cpp
if (file.disposition() == vix::files::OpenDisposition::existing)
{
    // This handle was opened using the existing-file policy.
}
```

## Source code

- [File.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/File.hpp#L224)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L252)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L285)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Resource ownership](/docs/domains/files/resource-ownership/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
