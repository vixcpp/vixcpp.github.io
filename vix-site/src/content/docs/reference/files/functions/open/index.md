# vix::files::open

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<File> open(
    const Path &path,
    OpenOptions options);
```


Opens a regular file according to its access and disposition and returns an owning `File`. Vix 3.0.1 requests close-on-exec and nonblocking opening on POSIX hosts that provide those flags. Creation or truncation may still precede a later error.

Write-capable opening rejects a final symbolic link; read-only opening may follow one. After native opening, the provider checks that the object is a regular file. On supported POSIX hosts, a FIFO or device can be rejected without waiting for a peer. Ordinary filesystem operations have no public deadline.

## Parameters

- `path`: Path of the file to open.
- `options`: Access mode and opening disposition.

## Return

An owning File on success, or an Error if the operation fails.

The call is synchronous and borrows `path` until it returns. On success the caller owns the returned `File`; explicit `close()` can report a native failure. An earlier path query does not reserve an object.

On POSIX, `O_CLOEXEC` prevents an ordinary Files descriptor from leaking into a subsequently executed child when the flag is available. The Windows provider requests a noninheritable CRT descriptor. These rules do not govern every resource or process-launch path.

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

## Behavior example

For example, opening a FIFO on a supported POSIX host is rejected as a non-regular file rather than waiting for another process to open the other end. A regular file still opens according to its selected disposition.

## Version history

<p class="technical-scroll-hint">Scroll horizontally to see every column.</p>
<div class="technical-table-scroll" role="region" aria-label="open version history" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Applies to</th><th scope="col"><a href="/docs/statuses/#behavior-status">Status</a></th><th scope="col">Observable behavior</th><th scope="col">Remaining limits</th></tr></thead><tbody><tr><td>3.0.0</td><td>POSIX</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Known issue</span></td><td>An opened descriptor could be inherited after process execution. Opening a FIFO or device could block before regular-file validation.</td><td>These observations do not describe the Windows opening policy.</td></tr><tr><td>3.0.1</td><td>POSIX hosts providing O_CLOEXEC and O_NONBLOCK</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Addressed</span></td><td>Opening requests close-on-exec and nonblocking flags before rejecting non-regular files.</td><td>The flags are conditional on host support. Ordinary filesystem I/O still has no public deadline.</td></tr></tbody></table></div>

## Source code

- [Files.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp#L145)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L294)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L326)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Opening files](/docs/domains/files/opening-files/)
- [`Path`](/docs/reference/files/types/path/)
- [`File`](/docs/reference/files/types/file/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
- [`vix::Result`](/docs/standard/results-errors/)
