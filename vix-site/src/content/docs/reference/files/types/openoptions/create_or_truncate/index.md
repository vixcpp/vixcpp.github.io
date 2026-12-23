# vix::files::OpenOptions::create_or_truncate

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr OpenOptions create_or_truncate() noexcept
{
    return {FileAccess::write, OpenDisposition::create_or_truncate};
}
```

Returns a write-only policy for creating a file or truncating an existing one. Applying the policy through `open()` discards the previous contents of an existing file.


This function constructs a policy value without accessing the filesystem. [`open()`](/docs/reference/files/functions/open/) later requests write access and creates an absent file or truncates an existing one. A later opening failure can still occur after the destination was created or truncated.

## Example

```cpp
auto options = vix::files::OpenOptions::create_or_truncate();
auto opened = vix::files::open(path, options);
```

Check `opened` and account for possible prior content loss.

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L186)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Opening files](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
