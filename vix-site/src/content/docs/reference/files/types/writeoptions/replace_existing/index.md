# vix::files::WriteOptions::replace_existing

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [WriteOptions](/docs/reference/files/types/writeoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr WriteOptions replace_existing() noexcept
{
    return WriteOptions{DestinationPolicy::replace_existing};
}
```

Returns an option value requiring an existing destination. The call performs no filesystem work. [`write_all()`](/docs/reference/files/functions/write_all/) and [`write_utf8()`](/docs/reference/files/functions/write_utf8/) apply the policy later and truncate the destination. Opening can have destructive effects before a later failure is reported.

## Example

```cpp
auto options = vix::files::WriteOptions::replace_existing();
auto policy = options.destination_policy();
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L349)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Writing files](/docs/domains/files/writing-files/)
- [`WriteOptions`](/docs/reference/files/types/writeoptions/)
- [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
