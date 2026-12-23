# vix::files::OpenOptions::disposition

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] constexpr OpenDisposition disposition() const noexcept
{
    return disposition_;
}
```

Returns the configured opening disposition.

Returns the selected [`OpenDisposition`](/docs/reference/files/enums/opendisposition/) by value. The call reads only this option object and performs no filesystem operation. Synchronize with assignment to the same object when accessed from another thread.

## Example

```cpp
auto options = vix::files::OpenOptions::append_existing();

if (options.disposition() == vix::files::OpenDisposition::append_existing)
{
    // The policy requests append behavior on an existing file.
}
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L222)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Opening files](/docs/domains/files/opening-files/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
