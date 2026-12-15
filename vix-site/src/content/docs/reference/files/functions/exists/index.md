# vix::files::exists

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<bool> exists(
      const Path &path);
```

Returns a successful `true` or `false` observation, or an error if the check fails. Follows symbolic links; a dangling link may report `false`. See [Metadata](/docs/domains/files/metadata/).

## Parameters

- `path` — Path to examine.

## Return

true if the target exists, false if it does not exist, or an Error if the check fails.

## Source code

- [Files.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Files.hpp#L399)
- [FilesPosix.cpp — Posix implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L327)
- [FilesWindows.cpp — Windows implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L394)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Metadata](/docs/domains/files/metadata/)
- [`Path`](/docs/reference/files/types/path/)
- [`vix::Result`](/docs/standard/results-errors/)
