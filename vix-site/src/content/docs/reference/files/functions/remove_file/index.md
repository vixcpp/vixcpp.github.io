# vix::files::remove_file

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> remove_file(
      const Path &path);
```

Removes a non-directory entry. The intended contract removes a final symbolic link itself rather than its target. There is no rollback.

## Parameters

- `path` — Path of the entry to remove.

## Return

Success when removal completes, or an Error if removal fails.

## Source code

- [Files.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Files.hpp#L542)
- [FilesPosix.cpp — Posix implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L420)
- [FilesWindows.cpp — Windows implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L481)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Removing](/docs/domains/files/removing/)
- [`Path`](/docs/reference/files/types/path/)
- [`vix::Result`](/docs/standard/results-errors/)
