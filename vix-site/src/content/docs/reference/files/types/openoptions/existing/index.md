# vix::files::OpenOptions::existing

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr OpenOptions existing(FileAccess access) noexcept
{
    return {access, OpenDisposition::existing};
}
```

Returns a policy for opening an existing file with the requested `FileAccess`, without creating or truncating it. Applying the policy through `open()` fails when the file is missing.


This function constructs a policy with the requested [`FileAccess`](/docs/reference/files/enums/fileaccess/) and `OpenDisposition::existing`. It performs no lookup or reservation. [`open()`](/docs/reference/files/functions/open/) applies it later and returns an error if the file is absent.

## Example

```cpp
auto options = vix::files::OpenOptions::existing(vix::files::FileAccess::read);
auto opened = vix::files::open(path, options);
```

Check `opened` before using the returned `File`.

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L143)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Opening files](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
