# vix::files::CopyOptions::create_or_replace

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [CopyOptions](/docs/reference/files/types/copyoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr CopyOptions create_or_replace() noexcept
{
    return CopyOptions{DestinationPolicy::create_or_replace};
}
```

Copies to a new or existing destination.

Returns a `CopyOptions` value whose `destination_policy()` is `DestinationPolicy::create_or_replace`. This function does not access the filesystem. [`copy_file()`](/docs/reference/files/functions/copy_file/) may create the destination or replace existing content when it runs. A failed replacement can leave partial changes; the current copy implementation has additional documented correctness limits.

## Example

```cpp
auto options = vix::files::CopyOptions::create_or_replace();
auto policy = options.destination_policy();
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L424)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Copying and renaming](/docs/domains/files/copying-and-renaming/)
- [`CopyOptions`](/docs/reference/files/types/copyoptions/)
- [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
