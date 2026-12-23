# vix::files::CopyOptions::destination_policy

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [CopyOptions](/docs/reference/files/types/copyoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] constexpr DestinationPolicy destination_policy() const noexcept
{
    return policy_;
}
```

Returns the selected destination policy.

Returns the configured [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/) value. The call does not access the filesystem or change the option. Concurrent reads of an object that is not being modified follow ordinary C++ object rules; synchronize with assignment to the same object.

## Example

```cpp
auto options = vix::files::CopyOptions::create_new();

if (options.destination_policy() == vix::files::DestinationPolicy::create_new)
{
    // This option requires an absent destination when copy_file() runs.
}
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L436)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Copying and renaming](/docs/domains/files/copying-and-renaming/)
- [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
