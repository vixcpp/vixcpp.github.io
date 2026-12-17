# vix::files::write_utf8

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> write_utf8(
    const Path &path,
    std::string_view text,
    WriteOptions options);
```

Validates UTF-8 before opening the destination, then writes through `write_all()`. Invalid encoding leaves the destination untouched by this operation; later I/O failures need not. See [Writing files](/docs/domains/files/writing-files/).

## Parameters

- `path`: Destination file path.
- `text`: UTF-8 encoded text to write.
- `options`: Destination creation or replacement policy.

## Return

Success when writing completes, or an Error if validation or writing fails.

The call is synchronous. It borrows `path` and the memory viewed by `text` until it returns; keep both valid and keep the text unchanged during the call. `WriteOptions` is passed by value. The function validates the supplied bytes as UTF-8 but does not normalize text or add a byte-order mark. A successful result has the same write-and-close boundary as [`write_all()`](/docs/reference/files/functions/write_all/), without a crash-durability guarantee.

## Example

Write valid UTF-8 text to a new destination:

```cpp
auto written = vix::files::write_utf8(
    path,
    text,
    vix::files::WriteOptions::create_new());

if (!written)
{
    // Invalid text is rejected before opening; I/O failure may leave partial data.
}
```

## Source code

- [Files.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Files.hpp#L323)
- [FilesCommon.cpp: Common implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesCommon.cpp#L104)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Writing files](/docs/domains/files/writing-files/)
- [`Path`](/docs/reference/files/types/path/)
- [`WriteOptions`](/docs/reference/files/types/writeoptions/)
- [`vix::Result`](/docs/standard/results-errors/)
