# vix::files::ReadLimit::ReadLimit

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [ReadLimit](/docs/reference/files/types/readlimit/)

Declared in `<vix/files/Options.hpp>`

```cpp
ReadLimit() = delete;

constexpr explicit ReadLimit(std::uint64_t bytes) noexcept
    : bytes_(bytes)
{
}

ReadLimit(const ReadLimit &) = default;

ReadLimit(ReadLimit &&) noexcept = default;
```

Default construction is deleted. Construct a limit explicitly from a `std::uint64_t` byte count; copy and move construction preserve that count. The limit is inclusive when passed to a whole-file read.

A zero limit permits only empty content. Constructing the value does not inspect a file or allocate a content buffer. An operation can still fail for reasons other than exceeding the limit, including opening, reading, allocation, or closing.

## Example

```cpp
vix::files::ReadLimit limit{1024 * 1024};
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L261)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Reading files](/docs/domains/files/reading-files/)
- [`ReadLimit`](/docs/reference/files/types/readlimit/)
