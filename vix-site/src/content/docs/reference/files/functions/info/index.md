# vix::files::info

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<FileInfo> info(
      const Path &path);
```

Observes the object type and available size and modification time. Follows symbolic links. The metadata does not reserve the object or provide a stable snapshot.

## Parameters

- `path` — Path to inspect.

## Return

FileInfo on success, or an Error if metadata retrieval fails.

## Source code

- [Files.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Files.hpp#L365)
- [FilesPosix.cpp — Posix implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L318)
- [FilesWindows.cpp — Windows implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L379)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Metadata](/docs/domains/files/metadata/)
- [`Path`](/docs/reference/files/types/path/)
- [`FileInfo`](/docs/reference/files/types/fileinfo/)
- [`vix::Result`](/docs/standard/results-errors/)
