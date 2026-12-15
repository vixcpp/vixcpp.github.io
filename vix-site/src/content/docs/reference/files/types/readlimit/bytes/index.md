# vix::files::ReadLimit::bytes

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [ReadLimit](/docs/reference/files/types/readlimit/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] constexpr std::uint64_t bytes() const noexcept { return bytes_; }
```

Returns the configured byte limit.

Maximum permitted number of bytes.

## Source code

- [Options.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L282)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Reading files](/docs/domains/files/reading-files/)
