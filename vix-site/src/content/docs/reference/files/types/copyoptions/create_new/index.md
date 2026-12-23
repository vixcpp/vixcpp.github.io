# vix::files::CopyOptions::create_new

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [CopyOptions](/docs/reference/files/types/copyoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr CopyOptions create_new() noexcept
{
    return CopyOptions{DestinationPolicy::create_new};
}
```

Copies only when the destination is absent.

Returns a `CopyOptions` value whose `destination_policy()` is `DestinationPolicy::create_new`. This function does not access the filesystem or reserve a name. [`copy_file()`](/docs/reference/files/functions/copy_file/) applies the policy when called, and an already existing destination is an error.

## Example

```cpp
auto options = vix::files::CopyOptions::create_new();
auto policy = options.destination_policy();
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L408)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Copying and renaming](/docs/domains/files/copying-and-renaming/)
- [`CopyOptions`](/docs/reference/files/types/copyoptions/)
- [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
