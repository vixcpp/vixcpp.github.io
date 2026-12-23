# vix::files::CopyOptions::CopyOptions

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [CopyOptions](/docs/reference/files/types/copyoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
CopyOptions() = delete;

CopyOptions(const CopyOptions &) = default;

CopyOptions(CopyOptions &&) noexcept = default;
```

Default construction is deleted. Copy and move construction are defaulted and preserve the `CopyOptions` policy value; constructing or copying an option does not access the filesystem.

The source object must be valid through the constructor call. The destination is an independent policy value. A moved-from `CopyOptions` remains a valid C++ object, but the public contract does not specify which policy it then reports; assign a new value before relying on it.

## Example

Construct from a factory and copy the selected policy:

```cpp
auto original = vix::files::CopyOptions::create_new();
vix::files::CopyOptions copy{original};
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L401)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Copying and renaming](/docs/domains/files/copying-and-renaming/)
- [`CopyOptions`](/docs/reference/files/types/copyoptions/)
