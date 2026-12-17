# vix::files::WriteOptions::create_or_replace

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [WriteOptions](/docs/reference/files/types/writeoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr WriteOptions create_or_replace() noexcept
{
    return WriteOptions{DestinationPolicy::create_or_replace};
}
```

Returns an option value allowing a missing destination to be created or an existing one to be truncated. The call performs no filesystem work. [`write_all()`](/docs/reference/files/functions/write_all/) and [`write_utf8()`](/docs/reference/files/functions/write_utf8/) apply the policy later. A failure after opening can leave partial data; the policy provides no rollback.

## Example

```cpp
auto options = vix::files::WriteOptions::create_or_replace();
auto policy = options.destination_policy();
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L358)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Writing files](/docs/domains/files/writing-files/)
- [`WriteOptions`](/docs/reference/files/types/writeoptions/)
- [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
