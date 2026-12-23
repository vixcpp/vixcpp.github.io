# vix::files::OpenOptions::OpenOptions

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
OpenOptions() = delete;

OpenOptions(const OpenOptions &) = default;

OpenOptions(OpenOptions &&) noexcept = default;
```

Default construction is deleted. Copy and move construction are defaulted and preserve the `OpenOptions` policy value; constructing or copying an option does not access the filesystem.

Use a named factory to select a valid access/disposition combination. The resulting object owns two small policy values; neither construction overload opens a file. After moving from an option, assign a new policy before depending on its contents.

## Example

```cpp
auto original = vix::files::OpenOptions::existing(vix::files::FileAccess::read);
vix::files::OpenOptions copy{original};
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L129)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Opening files](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
