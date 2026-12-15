# vix::files::OpenOptions::open_or_create

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr OpenOptions open_or_create(FileAccess access) noexcept { return {access, OpenDisposition::open_or_create}; }
```

Returns a policy for opening a file with the requested `FileAccess`, creating it if missing. Applying the policy through `open()` preserves the contents of an existing file.


This function constructs a policy. It does not access the filesystem. The policy is applied by [`open()`](/docs/reference/files/functions/open/).

## Source code

- [Options.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L153)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Opening files](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
