# vix::files::WriteOptions::destination_policy

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [WriteOptions](/docs/reference/files/types/writeoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] constexpr DestinationPolicy destination_policy() const noexcept
{
    return policy_;
}
```

Returns the selected destination policy.

Returns the stored [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/) by value. The call does not inspect a destination or change the object. Synchronize it with assignment to the same object from another thread.

## Example

```cpp
auto options = vix::files::WriteOptions::create_new();

if (options.destination_policy() == vix::files::DestinationPolicy::create_new)
{
    // The later write requires an absent destination.
}
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L370)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Writing files](/docs/domains/files/writing-files/)
- [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
