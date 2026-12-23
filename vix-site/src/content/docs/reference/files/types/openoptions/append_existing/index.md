# vix::files::OpenOptions::append_existing

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr OpenOptions append_existing() noexcept
{
    return {FileAccess::write, OpenDisposition::append_existing};
}
```

Returns a write-only policy for opening an existing file for appending. Applying the policy through `open()` fails when the file is missing; writes go to the end of the file.


This function constructs a policy value. It does not access the filesystem or reserve a file. [`open()`](/docs/reference/files/functions/open/) applies it later. The returned policy requests `FileAccess::write` and `OpenDisposition::append_existing`; opening fails if the target is absent, and writes use append behavior when opening succeeds.

## Example

```cpp
auto options = vix::files::OpenOptions::append_existing();
auto opened = vix::files::open(path, options);
```

Check `opened` before using the returned `File`.

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L197)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Opening files](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
