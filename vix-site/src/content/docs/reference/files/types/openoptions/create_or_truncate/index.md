# vix::files::OpenOptions::create_or_truncate

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr OpenOptions create_or_truncate() noexcept { return {FileAccess::write, OpenDisposition::create_or_truncate}; }
```

Returns a write-only policy for creating a file or truncating an existing one. Applying the policy through `open()` discards the previous contents of an existing file.


This function constructs a policy. It does not access the filesystem. The policy is applied by [`open()`](/docs/reference/files/functions/open/).

## Source code

- [Options.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L186)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Opening files](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
