# vix::files::ReadLimit::maximum

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [ReadLimit](/docs/reference/files/types/readlimit/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr ReadLimit maximum() noexcept
{
    return ReadLimit{std::numeric_limits<std::uint64_t>::max()};
}
```

Returns the largest representable read limit.

ReadLimit containing UINT64_MAX.

This removes a practical application-level size bound. Prefer an explicit limit for untrusted file content.

The returned value does not establish that `read_all()` or `read_utf8()` can allocate enough memory to hold a large file. It is a policy value, not a resource reservation.

## Example

```cpp
auto limit = vix::files::ReadLimit::maximum();
```

Use an explicit smaller limit when the application must bound accepted content.

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L300)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Reading files](/docs/domains/files/reading-files/)
- [`ReadLimit`](/docs/reference/files/types/readlimit/)
