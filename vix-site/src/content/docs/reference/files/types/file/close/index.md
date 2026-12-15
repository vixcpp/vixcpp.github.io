# vix::files::File::close

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Declared in `<vix/files/File.hpp>`

```cpp
[[nodiscard]] vix::Result<void> close();
```

Closes the file and releases its descriptor.

Success if closing succeeds, or an Error if the native close operation fails.

Closing releases ownership of the native descriptor.

The operation is idempotent:

- Closing an open file attempts native closure.

- Closing an already-closed file succeeds if no previous close error was recorded.

- If a previous close attempt failed, subsequent calls return the saved error.

Once a close attempt has been made, the File no longer owns the descriptor, even if the native close operation reported an error.

Closing errors should be checked explicitly when they matter to the application.

Do not call read_some(), write_some(), seek(), tell(), or flush() after the file is closed.

`close()` is synchronous and can report an error from the native close call. After that call, `is_open()` is `false` even if close failed; the same `File` cannot retry closure of that descriptor. The method requires exclusive access to the object; do not race it with any other member call or destruction.

## Example

Observe closure before the object is destroyed:

```cpp
auto closed = file.close();

if (!closed)
{
    // Preserve closed.error() for reporting.
}
```

## Source code

- [File.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/File.hpp#L492)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L291)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L324)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Resource ownership](/docs/domains/files/resource-ownership/)
- [`vix::Result`](/docs/standard/results-errors/)
