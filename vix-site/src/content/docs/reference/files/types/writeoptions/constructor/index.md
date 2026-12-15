# vix::files::WriteOptions::WriteOptions

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [WriteOptions](/docs/reference/files/types/writeoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
WriteOptions() = delete;
WriteOptions(const WriteOptions &) = default;
WriteOptions(WriteOptions &&) noexcept = default;
```

Default construction is deleted. Copy and move construction are defaulted and preserve the `WriteOptions` policy value; constructing or copying an option does not access the filesystem.

## Source code

- [Options.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L331)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Writing files](/docs/domains/files/writing-files/)
- [`WriteOptions`](/docs/reference/files/types/writeoptions/)
