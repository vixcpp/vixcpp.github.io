# vix::files::OpenOptions::access

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] constexpr FileAccess access() const noexcept
{
    return access_;
}
```

Returns the configured access mode.

Returns the requested [`FileAccess`](/docs/reference/files/enums/fileaccess/) value. The call reads only this option object and performs no filesystem operation. Synchronize with assignment to the same object when accessed from another thread.

## Example

```cpp
auto options = vix::files::OpenOptions::existing(vix::files::FileAccess::read);

if (options.access() == vix::files::FileAccess::read)
{
    // The option requests read access when open() is called.
}
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L215)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Opening files](/docs/domains/files/opening-files/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
