# vix::files::OpenOptions::create_new

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr OpenOptions create_new(FileAccess access) noexcept
{
    return {access, OpenDisposition::create_new};
}
```

Returns a policy for creating a file with the requested `FileAccess` only when its name is absent. Applying the policy through `open()` fails when the file already exists.


This function constructs a policy value with the supplied [`FileAccess`](/docs/reference/files/enums/fileaccess/) and `OpenDisposition::create_new`. It does not check or reserve the path. [`open()`](/docs/reference/files/functions/open/) applies the policy later and reports a failure if the destination name already exists.

## Example

```cpp
auto options = vix::files::OpenOptions::create_new(vix::files::FileAccess::write);
auto opened = vix::files::open(path, options);
```

Check `opened` before using the returned `File`.

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L163)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Opening files](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
