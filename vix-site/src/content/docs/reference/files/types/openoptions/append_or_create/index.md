# vix::files::OpenOptions::append_or_create

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr OpenOptions append_or_create() noexcept
{
    return {FileAccess::write, OpenDisposition::append_or_create};
}
```

Returns a write-only policy for opening a file for appending, creating it if missing. Applying the policy through `open()` preserves existing contents and directs writes to the end.


This function constructs a policy value. It does not access the filesystem. [`open()`](/docs/reference/files/functions/open/) later requests `FileAccess::write` and `OpenDisposition::append_or_create`. Existing contents are not truncated by opening, and writes use append behavior; creating a new file can still fail.

## Example

```cpp
auto options = vix::files::OpenOptions::append_or_create();
auto opened = vix::files::open(path, options);
```

Check `opened` before using the returned `File`.

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L208)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Opening files](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
