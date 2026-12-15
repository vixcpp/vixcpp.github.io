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

- `path` — Path of the file to read.
- `limit` — Maximum number of bytes permitted.

## Return

A vector containing the file contents, or an Error if reading fails.

## Source code

- [Files.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Files.hpp#L191)
- [FilesCommon.cpp — Common implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesCommon.cpp#L47)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Reading files](/docs/domains/files/reading-files/)
- [`Path`](/docs/reference/files/types/path/)
- [`ReadLimit`](/docs/reference/files/types/readlimit/)
- [`vix::Result`](/docs/standard/results-errors/)
