# vix::files::OpenOptions::append_existing

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr OpenOptions append_existing() noexcept { return {FileAccess::write, OpenDisposition::append_existing}; }
```

Returns a write-only policy for opening an existing file for appending. Applying the policy through `open()` fails when the file is missing; writes go to the end of the file.


This function constructs a policy. It does not access the filesystem. The policy is applied by [`open()`](/docs/reference/files/functions/open/).

## Source code

- [Options.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L197)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Opening files](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
