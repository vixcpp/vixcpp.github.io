# vix::files::open

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<File> open(
    const Path &path,
    OpenOptions options);
```

Opens a regular file according to its access and disposition. Success transfers ownership of a native resource through `File`. Read-only opening may follow links; write-capable opening is intended to reject a final symbolic link. An opening failure can occur after creation or truncation. The current implementation can block before rejecting certain special files. See [Opening files](/docs/domains/files/opening-files/).

Opening a write-capable file rejects a final symbolic link. Read-only opening may follow one. The opened object must be a regular file. POSIX opens the descriptor without `O_CLOEXEC` in this revision.

## Parameters

- `path`: Path of the file to open.
- `options`: Access mode and opening disposition.

## Return

An owning File on success, or an Error if the operation fails.

The call is synchronous and borrows `path` only until it returns. `OpenOptions` is passed by value. On success the caller owns the returned `File` and must keep it alive for operations on that handle. Explicit `close()` can report a native close failure; destruction releases the handle without reporting one. No exclusive namespace ownership or atomic check-then-open sequence is established by an earlier path query.

On POSIX, the current `open()` call does not set `O_CLOEXEC`; applications that create child processes must account for possible descriptor inheritance. The Windows provider converts the native handle to a noninheritable C runtime descriptor. These are current provider behaviors, not a cross-platform guarantee about every process-launch mechanism.

## Example

Open an existing regular file, then observe closure explicitly:

```cpp
auto opened = vix::files::open(
    path,
    vix::files::OpenOptions::existing(vix::files::FileAccess::read));

if (opened)
{
    auto file = opened.take();
    auto closed = file.close();
    if (!closed)
    {
        // Report the close error.
    }
}
```

## Source code

- [Files.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Files.hpp#L145)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L293)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L326)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Opening files](/docs/domains/files/opening-files/)
- [`Path`](/docs/reference/files/types/path/)
- [`File`](/docs/reference/files/types/file/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
- [`vix::Result`](/docs/standard/results-errors/)
