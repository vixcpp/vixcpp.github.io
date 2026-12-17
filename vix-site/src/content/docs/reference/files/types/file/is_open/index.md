# vix::files::File::is_open

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Declared in `<vix/files/File.hpp>`

```cpp
[[nodiscard]] bool is_open() const noexcept;
```

Checks whether the file is open.

true if this object owns an open descriptor, false otherwise.

Returns false after a successful or failed close attempt that releases ownership of the descriptor, or after ownership has been moved away.

This reports local descriptor ownership. It does not check whether the path still exists, whether a previous write is durable, or whether a future read or write will succeed. Do not race this read with close, move, or destruction of the same `File`.

## Example

```cpp
if (file.is_open())
{
    // This File currently owns an open descriptor.
}
```

## Source code

- [File.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/File.hpp#L194)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L250)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L283)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Resource ownership](/docs/domains/files/resource-ownership/)
