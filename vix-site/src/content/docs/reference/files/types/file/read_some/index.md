# vix::files::File::read_some

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Declared in `<vix/files/File.hpp>`

```cpp
[[nodiscard]] vix::Result<std::size_t> read_some(std::span<std::byte> buffer);
```

Reads bytes from the current file position.

`buffer`: Writable buffer receiving the data.

The number of bytes read on success, or an Error if reading fails.

Reads up to buffer.size() bytes and advances the file position by the number actually read.

A successful read may return fewer bytes than requested.

A return value of zero means either:

- The end of the file was reached.

- The supplied buffer was empty.

The file must be open with read or read_write access.

Reading from a closed or write-only File terminates the process.

This operation does not guarantee that the requested buffer is completely filled.

The call is synchronous and borrows the writable span until it returns; keep its storage alive and do not access it concurrently. On success, only the first returned byte count is newly written by this call. With a nonempty buffer, zero reports end-of-file at that observation; a file can later grow. A failed `Result` has no byte count. Do not overlap reads or race a read with seek, close, move, or destruction on the same `File` without coordination.

## Example

Process only the bytes reported by a successful read:

```cpp
std::array<std::byte, 256> buffer{};
auto received = file.read_some(buffer);

if (received)
{
    const auto count = received.value();
    // Process buffer.data()[0] through buffer.data()[count - 1].
}
```

Include `<array>` for this fragment.

## Source code

- [File.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/File.hpp#L276)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L253)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L286)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Resource ownership](/docs/domains/files/resource-ownership/)
- [`vix::Result`](/docs/standard/results-errors/)
