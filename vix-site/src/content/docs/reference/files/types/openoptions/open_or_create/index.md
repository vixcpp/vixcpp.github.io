# vix::files::OpenOptions::open_or_create

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr OpenOptions open_or_create(FileAccess access) noexcept
{
    return {access, OpenDisposition::open_or_create};
}
```

Returns a policy for opening a file with the requested `FileAccess`, creating it if missing. Applying the policy through `open()` preserves the contents of an existing file.


This function constructs a policy value with the requested [`FileAccess`](/docs/reference/files/enums/fileaccess/) and `OpenDisposition::open_or_create`. It does not access the filesystem. [`open()`](/docs/reference/files/functions/open/) later creates an absent file or opens an existing one without truncating it. Creation or opening can still fail.

## Example

```cpp
auto options = vix::files::OpenOptions::open_or_create(vix::files::FileAccess::read_write);
auto opened = vix::files::open(path, options);
```

Check `opened` before using the returned `File`.

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L153)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Opening files](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
