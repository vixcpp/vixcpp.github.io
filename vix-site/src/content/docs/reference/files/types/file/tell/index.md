# vix::files::File::tell

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Declared in `<vix/files/File.hpp>`

```cpp
[[nodiscard]] vix::Result<std::uint64_t> tell() const;
```

Returns the current file position.

The current absolute byte offset, or an Error if the position cannot be obtained.

The returned position is measured in bytes from the beginning of the file.

The file must be open.

Calling tell() on a closed File terminates the process.

The call is synchronous and asks the native handle for its current offset. `const` on the C++ method does not make this observation safe to race with reads, writes, seeks, close, move, or destruction on the same `File`. The returned value is an observation, not a reservation of the position for a later operation.

## Example

```cpp
auto position = file.tell();

if (position)
{
    auto byte_offset = position.value();
    // Use the observed byte offset.
}
```

## Source code

- [File.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/File.hpp#L407)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L277)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L310)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Resource ownership](/docs/domains/files/resource-ownership/)
- [`vix::Result`](/docs/standard/results-errors/)
