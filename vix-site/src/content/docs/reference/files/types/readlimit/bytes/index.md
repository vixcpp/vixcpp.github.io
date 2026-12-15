# vix::files::ReadLimit::bytes

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [ReadLimit](/docs/reference/files/types/readlimit/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] constexpr std::uint64_t bytes() const noexcept
{
    return bytes_;
}
```

Returns the configured byte limit.

Returns the stored inclusive content limit in bytes. This is the ceiling applied by [`read_all()`](/docs/reference/files/functions/read_all/) and [`read_utf8()`](/docs/reference/files/functions/read_utf8/); it is not the amount of memory those functions allocate or the number of bytes they necessarily read. The accessor performs no filesystem work.

## Example

```cpp
vix::files::ReadLimit limit{4096};
std::uint64_t ceiling = limit.bytes();
```

Include `<cstdint>` for this fragment.

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L282)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Reading files](/docs/domains/files/reading-files/)
