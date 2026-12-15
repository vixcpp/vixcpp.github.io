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

- `path` — Destination file path.
- `data` — Bytes to write.
- `options` — Destination creation or replacement policy.

## Return

Success when all bytes are written and the file closes successfully, or an Error.

## Source code

- [Files.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Files.hpp#L281)
- [FilesCommon.cpp — Common implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesCommon.cpp#L85)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Writing files](/docs/domains/files/writing-files/)
- [`Path`](/docs/reference/files/types/path/)
- [`WriteOptions`](/docs/reference/files/types/writeoptions/)
- [`vix::Result`](/docs/standard/results-errors/)
