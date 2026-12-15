# vix::files::File::flush

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Declared in `<vix/files/File.hpp>`

```cpp
[[nodiscard]] vix::Result<void> flush();
```

Flushes written file data.

Success if flushing completes, or an Error if flushing fails.

For writable files, requests synchronization through the platform's native file API.

On POSIX systems, this uses fsync(). On Windows, this uses _commit().

For a read-only File, flush() succeeds without requesting a native synchronization.

The file must be open.

Flushing a closed File terminates the process.

Successful flushing does not provide a general transaction or atomic replacement guarantee.

The call is synchronous and may block in the native synchronization request. The open `File` retains ownership after either result. The returned `Result` must be checked; a recognized native failure may receive an identity more specific than [`flush_failed`](/docs/reference/files/errors/flush_failed/). File synchronization alone does not establish durability of a newly created directory entry. Do not call `flush()` concurrently with writes, close, move, or destruction of the same `File` without application coordination.

## Example

Check the synchronization request separately from writing:

```cpp
auto flushed = file.flush();

if (!flushed)
{
    // Report the synchronization failure; the File remains open.
}
```

## Source code

- [File.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/File.hpp#L447)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L284)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L317)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Resource ownership](/docs/domains/files/resource-ownership/)
- [`vix::Result`](/docs/standard/results-errors/)
