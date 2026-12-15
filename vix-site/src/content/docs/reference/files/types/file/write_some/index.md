# vix::files::File::write_some

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Declared in `<vix/files/File.hpp>`

```cpp
[[nodiscard]] vix::Result<std::size_t> write_some(std::span<const std::byte> buffer);
```

Writes bytes at the current file position.

`buffer`: Read-only buffer containing the data.

The number of bytes written on success, or an Error if writing fails.

Attempts to write up to buffer.size() bytes.

A successful write may transfer fewer bytes than requested.

Applications requiring complete output must handle partial writes.

An empty buffer succeeds with a count of zero.

When opened in append mode, writes are directed to the end of the file.

The file must be open with write or read_write access.

Writing to a closed or read-only File terminates the process.

An operational write failure may occur after some bytes have already been written.

## Source code

- [File.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/File.hpp#L331)
- [FilesPosix.cpp — Posix implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L261)
- [FilesWindows.cpp — Windows implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L294)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Resource ownership](/docs/domains/files/resource-ownership/)
- [`vix::Result`](/docs/standard/results-errors/)
