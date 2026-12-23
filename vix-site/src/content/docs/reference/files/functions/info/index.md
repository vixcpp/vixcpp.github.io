# vix::files::info

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<FileInfo> info(
    const Path &path);
```

Observes the object type and available size and modification time. Follows symbolic links. The metadata does not reserve the object or provide a stable snapshot.

## Parameters

- `path`: Path to inspect.

## Return

[`FileInfo`](/docs/reference/files/types/fileinfo/) on success, or an `Error` if metadata retrieval fails. The type reports the resolved target, an optional size for a regular file, and an optional modification time. On Windows, failure to obtain modification time can leave that field empty while `info()` succeeds; failure to obtain a regular file's size returns an error.

The call is synchronous and borrows `path` until it returns. The returned `FileInfo` owns its metadata values, not a live handle or a reservation on the path. Another actor can change the filesystem immediately after the observation.

## Example

Check metadata retrieval before reading the recorded type:

```cpp
auto metadata = vix::files::info(path);

if (metadata)
{
    auto type = metadata.value().type();
    // Use the observed type according to the application's policy.
}
```

## Source code

- [Files.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp#L365)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L318)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L379)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Metadata](/docs/domains/files/metadata/)
- [`Path`](/docs/reference/files/types/path/)
- [`FileInfo`](/docs/reference/files/types/fileinfo/)
- [`vix::Result`](/docs/standard/results-errors/)
