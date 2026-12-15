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

- `path` — Destination file path.
- `text` — UTF-8 encoded text to write.
- `options` — Destination creation or replacement policy.

## Return

Success when writing completes, or an Error if validation or writing fails.

## Source code

- [Files.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Files.hpp#L323)
- [FilesCommon.cpp — Common implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesCommon.cpp#L104)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Writing files](/docs/domains/files/writing-files/)
- [`Path`](/docs/reference/files/types/path/)
- [`WriteOptions`](/docs/reference/files/types/writeoptions/)
- [`vix::Result`](/docs/standard/results-errors/)
