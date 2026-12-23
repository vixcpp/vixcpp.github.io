# vix::files::File::seek

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Declared in `<vix/files/File.hpp>`

```cpp
[[nodiscard]] vix::Result<std::uint64_t> seek(std::int64_t offset, SeekOrigin origin);
```

Changes the current file position.

`offset`: Signed byte offset relative to origin. `origin`: Reference position for the offset.

The resulting absolute byte position, or an Error if seeking fails.

SeekOrigin determines the reference position:

- begin: beginning of the file.

- current: current file position.

- end: end of the file.

Negative offsets are permitted when the resulting position is valid.

Seeking beyond the end of a regular file does not itself extend the file.

The file must be open.

Seeking on a closed File terminates the process.

Invalid offsets and platform I/O failures are reported through Result.

The call is synchronous and changes this handle's position only when the native seek succeeds. The returned position is an absolute byte offset. A failed `Result` does not establish the requested position; do not perform a dependent transfer as though the seek succeeded. The current providers map native `EINVAL` to [`invalid_offset`](/docs/reference/files/errors/invalid_offset/). Coordinate seeking with any reads or writes using the same `File`, including operations from another thread.

## Example

Only read after the requested position is established:

```cpp
auto positioned = file.seek(0, vix::files::SeekOrigin::begin);

if (positioned)
{
    // A following read begins from the resulting position.
}
```

## Source code

- [File.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/File.hpp#L377)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L269)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L302)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Resource ownership](/docs/domains/files/resource-ownership/)
- [`SeekOrigin`](/docs/reference/files/enums/seekorigin/)
- [`vix::Result`](/docs/standard/results-errors/)
