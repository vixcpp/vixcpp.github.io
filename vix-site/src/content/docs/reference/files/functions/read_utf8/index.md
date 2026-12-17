# vix::files::read_utf8

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<std::string> read_utf8(
    const Path &path,
    ReadLimit limit);
```

Reads the complete file and validates UTF-8. Invalid encoding returns `errors::invalid_utf8`. The limit is measured in bytes, not characters; valid text is not normalized or parsed. See [Reading files](/docs/domains/files/reading-files/).

The implementation first accumulates bytes in a vector, then constructs a separate string before UTF-8 validation. Peak live storage can therefore exceed twice the file size, apart from vector capacity and other allocations.

## Parameters

- `path`: Path of the file to read.
- `limit`: Maximum permitted file size in bytes.

## Return

The file contents as a UTF-8 string, or an Error if reading or validation fails.

The call is synchronous and borrows `path` until it returns. `ReadLimit` is passed by value. On success the string owns its contents. The implementation reads the full byte sequence first, then copies it to a string and validates UTF-8. It does not return partially decoded text after a read, limit, close, or validation failure. For large data, consider incremental byte I/O and application-managed text decoding.

## Example

Read a bounded text file and handle invalid encoding separately:

```cpp
auto content = vix::files::read_utf8(path, vix::files::ReadLimit{1024 * 1024});

if (!content && content.error().identity() == vix::files::errors::invalid_utf8)
{
    // Report invalid file content or choose byte-oriented processing.
}
```

## Source code

- [Files.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Files.hpp#L232)
- [FilesCommon.cpp: Common implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesCommon.cpp#L72)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Reading files](/docs/domains/files/reading-files/)
- [`Path`](/docs/reference/files/types/path/)
- [`ReadLimit`](/docs/reference/files/types/readlimit/)
- [`vix::Result`](/docs/standard/results-errors/)
