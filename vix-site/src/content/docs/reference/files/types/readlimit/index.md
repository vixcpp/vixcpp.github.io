# vix::files::ReadLimit

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [ReadLimit](/docs/reference/files/types/readlimit/)

Declared in `<vix/files/Options.hpp>`

Public interface excerpt; inline bodies and private state are omitted.

```cpp
class ReadLimit
{
public:
    ReadLimit() = delete;

    constexpr explicit ReadLimit(std::uint64_t bytes) noexcept;

    ReadLimit(const ReadLimit &) = default;

    ReadLimit(ReadLimit &&) noexcept = default;

    ReadLimit &operator=(const ReadLimit &) = default;

    ReadLimit &operator=(ReadLimit &&) noexcept = default;

    [[nodiscard]] constexpr std::uint64_t bytes() const noexcept;
    [[nodiscard]] constexpr bool operator==(const ReadLimit &) const noexcept = default;
    [[nodiscard]] static constexpr ReadLimit maximum() noexcept;
};
```

Defines the maximum number of bytes allowed in a read.

`ReadLimit` limits the content bytes accepted by [`read_all()`](/docs/reference/files/functions/read_all/) and [`read_utf8()`](/docs/reference/files/functions/read_utf8/). It is a value containing a `std::uint64_t` count; constructing or inspecting it does not read a file.

If a file contains more bytes than the configured limit, the operation returns an error instead of silently truncating the content.

ReadLimit::maximum() uses the largest uint64_t value. It does not guarantee that enough memory is available to read files of arbitrary size.

The limit does not bound all temporary allocations. The current complete-read implementation allocates a read chunk and grows a result buffer; `read_utf8()` also creates a separate string. A zero limit accepts empty content only. Distinct `ReadLimit` values can be used independently; synchronize assignment with concurrent reads of the same object.


## Public members

- [`ReadLimit`](/docs/reference/files/types/readlimit/constructor/): Default construction is deleted.
- [`operator=`](/docs/reference/files/types/readlimit/assignment/): Copy and move assignment are defaulted.
- [`bytes`](/docs/reference/files/types/readlimit/bytes/): Returns the configured byte limit.
- [`operator==`](/docs/reference/files/types/readlimit/equality/): Compares two read limits.
- [`maximum`](/docs/reference/files/types/readlimit/maximum/): Returns the largest representable read limit.

## Example

```cpp
vix::files::ReadLimit limit{4096};
```

Pass `limit` to a bounded whole-file read. The value is a byte ceiling, not a promise that a read will allocate exactly 4096 bytes. See [reading files](/docs/domains/files/reading-files/).

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L258)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Reading files](/docs/domains/files/reading-files/)
