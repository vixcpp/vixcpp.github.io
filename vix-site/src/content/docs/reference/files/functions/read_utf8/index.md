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

- `path` — Path of the file to read.
- `limit` — Maximum permitted file size in bytes.

## Return

The file contents as a UTF-8 string, or an Error if reading or validation fails.

## Source code

- [Files.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Files.hpp#L232)
- [FilesCommon.cpp — Common implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesCommon.cpp#L72)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Reading files](/docs/domains/files/reading-files/)
- [`Path`](/docs/reference/files/types/path/)
- [`ReadLimit`](/docs/reference/files/types/readlimit/)
- [`vix::Result`](/docs/standard/results-errors/)
