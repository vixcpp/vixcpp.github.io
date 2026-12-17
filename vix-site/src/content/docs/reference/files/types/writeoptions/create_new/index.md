# vix::files::WriteOptions::create_new

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [WriteOptions](/docs/reference/files/types/writeoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr WriteOptions create_new() noexcept
{
    return WriteOptions{DestinationPolicy::create_new};
}
```

Returns an option value requiring the destination file to be absent when the write begins. The call does not check or reserve the path. [`write_all()`](/docs/reference/files/functions/write_all/) and [`write_utf8()`](/docs/reference/files/functions/write_utf8/) apply the policy later and reject an existing target. A failed write after creation can leave a partial new file.

## Example

```cpp
auto options = vix::files::WriteOptions::create_new();
auto policy = options.destination_policy();
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L340)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Writing files](/docs/domains/files/writing-files/)
- [`WriteOptions`](/docs/reference/files/types/writeoptions/)
- [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
