# vix::files::ReadLimit::maximum

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [ReadLimit](/docs/reference/files/types/readlimit/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr ReadLimit maximum() noexcept { return ReadLimit{std::numeric_limits<std::uint64_t>::max()}; }
```

Returns the largest representable read limit.

ReadLimit containing UINT64_MAX.

This removes a practical application-level size bound. Prefer an explicit limit for untrusted file content.

## Source code

- [Options.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L300)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Reading files](/docs/domains/files/reading-files/)
- [`ReadLimit`](/docs/reference/files/types/readlimit/)
