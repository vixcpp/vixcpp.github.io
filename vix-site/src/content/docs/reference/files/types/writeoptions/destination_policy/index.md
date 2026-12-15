# vix::files::WriteOptions::destination_policy

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [WriteOptions](/docs/reference/files/types/writeoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] constexpr DestinationPolicy destination_policy() const noexcept { return policy_; }
```

Returns the selected destination policy.

The configured DestinationPolicy.

## Source code

- [Options.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L370)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Writing files](/docs/domains/files/writing-files/)
- [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
