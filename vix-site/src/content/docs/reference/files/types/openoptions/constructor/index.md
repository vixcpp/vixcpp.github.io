# vix::files::OpenOptions::OpenOptions

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
OpenOptions() = delete;
OpenOptions(const OpenOptions &) = default;
OpenOptions(OpenOptions &&) noexcept = default;
```

Default construction is deleted. Copy and move construction are defaulted and preserve the `OpenOptions` policy value; constructing or copying an option does not access the filesystem.

## Source code

- [Options.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L129)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Opening files](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
