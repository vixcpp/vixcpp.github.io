# vix::files::read_all

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<std::vector<std::byte>> read_all(
    const Path &path,
    ReadLimit limit);
```

Reads bytes until EOF within the inclusive limit. A limit violation returns `errors::size_limit_exceeded`, not a truncated vector. Memory use grows with the content; the limit is not a bound on total allocation. A final close error can also cause failure.

## Parameters

- `path`: Path of the file to read.
- `limit`: Maximum number of bytes permitted.

## Return

A vector containing the file contents, or an Error if reading fails.

The call is synchronous and borrows `path` until it returns. `ReadLimit` is passed by value. The implementation opens a regular file, reads in chunks, and explicitly closes it. The returned vector owns its bytes. A failed read, exceeded limit, or close error returns no partial vector; earlier bytes may have been read internally. The filesystem may change while the operation runs, so the result is the bytes actually observed by this read sequence, not a stable file snapshot.

## Example

Set a deliberate maximum before collecting an entire file:

```cpp
auto content = vix::files::read_all(path, vix::files::ReadLimit{1024 * 1024});

if (content)
{
    auto bytes = content.take();
    // Process the owned bytes.
}
```

## Source code

- [Files.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp#L191)
- [FilesCommon.cpp: Common implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesCommon.cpp#L47)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Reading files](/docs/domains/files/reading-files/)
- [`Path`](/docs/reference/files/types/path/)
- [`ReadLimit`](/docs/reference/files/types/readlimit/)
- [`vix::Result`](/docs/standard/results-errors/)
