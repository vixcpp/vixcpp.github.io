# vix::files::ReadLimit::operator==

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [ReadLimit](/docs/reference/files/types/readlimit/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] constexpr bool operator==(const ReadLimit &) const noexcept = default;
```

Compares two read limits.

true if both limits contain the same byte count.

The defaulted comparison examines the stored count; it does not compare files or perform a read. It can be evaluated at compile time.

## Example

```cpp
static_assert(vix::files::ReadLimit{4096} == vix::files::ReadLimit{4096});
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L289)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Reading files](/docs/domains/files/reading-files/)
- [`ReadLimit`](/docs/reference/files/types/readlimit/)
