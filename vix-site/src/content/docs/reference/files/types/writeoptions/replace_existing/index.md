# vix::files::WriteOptions::replace_existing

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [WriteOptions](/docs/reference/files/types/writeoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr WriteOptions replace_existing() noexcept { return WriteOptions{DestinationPolicy::replace_existing}; }
```

Replaces the contents of an existing file.

Options that require an existing destination.

Existing contents are truncated.


This function constructs a policy. It does not access the filesystem. The policy is applied by [`write_all()`](/docs/reference/files/functions/write_all/).

## Source code

- [Options.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L349)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Writing files](/docs/domains/files/writing-files/)
- [`WriteOptions`](/docs/reference/files/types/writeoptions/)
- [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
