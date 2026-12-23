# vix::files::write_all

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> write_all(
    const Path &path,
    std::span<const std::byte> data,
    WriteOptions options);
```

Transfers all supplied bytes and explicitly closes the file. Partial transfers are handled internally. Destination replacement truncates existing contents; an error can leave partial changes. No implicit durability or rollback is promised.

## Parameters

- `path`: Destination file path.
- `data`: Bytes to write.
- `options`: Destination creation or replacement policy.

## Return

Success when all bytes are written and the file closes successfully, or an Error.

The call is synchronous. It borrows `path` and the memory covered by `data` until it returns; keep that memory allocated and unchanged for the duration of the call. `WriteOptions` is passed by value. A successful result means the bytes were accepted by the native write calls and the file was closed; it does not establish durable storage. A failed result does not report a committed byte count, and the destination may have been created, truncated, or partly written.

## Example

Use an explicit destination policy and check the complete-write result:

```cpp
auto written = vix::files::write_all(
    path,
    bytes,
    vix::files::WriteOptions::create_new());

if (!written)
{
    // Apply the application's partial-destination policy.
}
```

## Source code

- [Files.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp#L281)
- [FilesCommon.cpp: Common implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesCommon.cpp#L85)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Writing files](/docs/domains/files/writing-files/)
- [`Path`](/docs/reference/files/types/path/)
- [`WriteOptions`](/docs/reference/files/types/writeoptions/)
- [`vix::Result`](/docs/standard/results-errors/)
