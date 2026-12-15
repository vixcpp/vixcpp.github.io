# vix::files::copy_file

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> copy_file(
    const Path &source,
    const Path &destination,
    CopyOptions options);
```

Copies the content of a regular file, not its complete metadata. It attempts to clean up a newly created destination after failure; `cleanup_failed` can retain the original failure as its cause. **Known defects:** copying onto the same filesystem object can destroy its content, and cleanup may incorrectly delete a preexisting destination. Do not rely on this implementation for data-critical copies.

The current providers do not compare underlying file identities before opening the destination. Replacing the source through the same path or a hard link can truncate the source before it is read. Cleanup of a newly created destination is attempted after transfer failure, but path races can make the cleanup affect another entry. Do not use this operation for untrusted or irreplaceable destinations without an application-level storage protocol.

## Parameters

- `source`: Source file path.
- `destination`: Destination file path.
- `options`: Destination creation or replacement policy.

## Return

Success when copying completes, or an Error if copying fails.

The operation is synchronous. It opens separate source and destination file handles, transfers content in chunks, and closes both handles before returning success. It does not flush for crash durability or copy complete metadata. The caller owns both `Path` values and must keep them alive through the call. `CopyOptions` is passed by value.

`create_new()` requires an absent destination; replacement policies can change existing content before a failure is reported. `copy_file()` does not provide an atomic replacement protocol. External synchronization is required if other threads or processes can mutate either path during the operation.

## Example

Use distinct, application-controlled paths and check the returned result:

```cpp
auto copied = vix::files::copy_file(
    source,
    destination,
    vix::files::CopyOptions::create_new());

if (!copied)
{
    // Keep the full Error, including any cleanup failure cause.
}
```

## Source code

- [Files.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Files.hpp#L663)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L471)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L522)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Copying and renaming](/docs/domains/files/copying-and-renaming/)
- [`Path`](/docs/reference/files/types/path/)
- [`CopyOptions`](/docs/reference/files/types/copyoptions/)
- [`vix::Result`](/docs/standard/results-errors/)
