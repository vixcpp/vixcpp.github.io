# vix::files::CopyOptions::replace_existing

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [CopyOptions](/docs/reference/files/types/copyoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr CopyOptions replace_existing() noexcept
{
    return CopyOptions{DestinationPolicy::replace_existing};
}
```

Copies over an existing destination.

Returns a `CopyOptions` value whose `destination_policy()` is `DestinationPolicy::replace_existing`. This function does not access the filesystem. [`copy_file()`](/docs/reference/files/functions/copy_file/) applies the policy when called; the destination must exist and its content can be truncated before a later failure. No rollback is provided.

## Example

```cpp
auto options = vix::files::CopyOptions::replace_existing();
auto policy = options.destination_policy();
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L417)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Copying and renaming](/docs/domains/files/copying-and-renaming/)
- [`CopyOptions`](/docs/reference/files/types/copyoptions/)
- [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
