# vix::files::OpenOptions::truncate_existing

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr OpenOptions truncate_existing() noexcept
{
    return {FileAccess::write, OpenDisposition::truncate_existing};
}
```

Returns a write-only policy for opening and truncating an existing file. Applying the policy through `open()` fails when the file is missing; successful opening discards its previous contents.


This function constructs a policy value without accessing the filesystem. [`open()`](/docs/reference/files/functions/open/) later requests write access and truncation of an existing file. The file must exist. Opening can fail after truncation has occurred; this policy provides no rollback.

## Example

```cpp
auto options = vix::files::OpenOptions::truncate_existing();
auto opened = vix::files::open(path, options);
```

Use this policy only when discarding prior contents is intended.

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L176)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Opening files](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
- [`FileAccess`](/docs/reference/files/enums/fileaccess/)
- [`OpenDisposition`](/docs/reference/files/enums/opendisposition/)
