# vix::Duration

**Header:** `<vix/Duration.hpp>` · **Namespace:** `vix`

## Declaration

```cpp
class Duration
{
public:
    constexpr Duration() noexcept = default;

    [[nodiscard]] static constexpr Duration nanoseconds(std::int64_t count) noexcept;
    [[nodiscard]] static constexpr Duration microseconds(std::int64_t count) noexcept;
    [[nodiscard]] static constexpr Duration milliseconds(std::int64_t count) noexcept;
    [[nodiscard]] static constexpr Duration seconds(std::int64_t count) noexcept;
    [[nodiscard]] static constexpr Duration minutes(std::int64_t count) noexcept;
    [[nodiscard]] static constexpr Duration hours(std::int64_t count) noexcept;
    [[nodiscard]] static constexpr Duration days(std::int64_t count) noexcept;
    [[nodiscard]] static constexpr Duration zero() noexcept;
    [[nodiscard]] static constexpr Duration min() noexcept;
    [[nodiscard]] static constexpr Duration max() noexcept;
    [[nodiscard]] static constexpr Duration from_chrono(
        std::chrono::nanoseconds value) noexcept;

    [[nodiscard]] constexpr std::chrono::nanoseconds to_chrono() const noexcept;
    [[nodiscard]] constexpr std::int64_t nanosecond_count() const noexcept;
    [[nodiscard]] constexpr std::optional<Duration> try_add(Duration other) const noexcept;
    [[nodiscard]] constexpr std::optional<Duration> try_subtract(Duration other) const noexcept;
    [[nodiscard]] constexpr std::optional<Duration> try_multiply(std::int64_t factor) const noexcept;
    [[nodiscard]] constexpr std::optional<Duration> try_divide(std::int64_t divisor) const noexcept;

    [[nodiscard]] friend constexpr Duration operator+(Duration left, Duration right) noexcept;
    [[nodiscard]] friend constexpr Duration operator-(Duration left, Duration right) noexcept;
    [[nodiscard]] constexpr Duration operator-() const noexcept;
    [[nodiscard]] friend constexpr Duration operator*(Duration value, std::int64_t factor) noexcept;
    [[nodiscard]] friend constexpr Duration operator*(std::int64_t factor, Duration value) noexcept;
    [[nodiscard]] constexpr Duration operator/(std::int64_t divisor) const noexcept;
    constexpr Duration& operator+=(Duration other) noexcept;
    constexpr Duration& operator-=(Duration other) noexcept;
    constexpr Duration& operator*=(std::int64_t factor) noexcept;
    constexpr Duration& operator/=(std::int64_t divisor) noexcept;
    [[nodiscard]] friend constexpr auto operator<=>(Duration, Duration) noexcept = default;

private:
    // Representation and inline definitions omitted from this excerpt.
};
```

Signed nanosecond interval.

The representation is signed 64-bit nanoseconds. Days are fixed 24-hour intervals. No dynamic storage. Checked arithmetic returns `std::optional`; unchecked overflow or division by zero terminates. Negative values are valid unless a consuming API forbids them.

## Contract

| Aspect | Behavior |
| --- | --- |
| Representation | Signed 64-bit nanoseconds. Fixed days are 86,400 seconds; no timezone or calendar is stored. |
| Construction | Named factories accept signed `std::int64_t`; scaled values must fit the nanosecond representation. |
| Checked arithmetic | `try_add`, `try_subtract`, `try_multiply`, and `try_divide` return `std::optional<Duration>`; invalid division returns `nullopt`. |
| Unchecked arithmetic | Operators terminate on overflow or division by zero. Integer division truncates toward zero. |
| Interop | `from_chrono` and `to_chrono` exchange `std::chrono::nanoseconds` without unit changes. |
| Ownership and thread safety | A plain value with no shared state or heap allocation; independent values can be used concurrently. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`construction`](#construction) | `Duration() noexcept`: Construct zero duration. |
| [`units`](#units) | Construct with named units; scaled overflow terminates. |
| [`bounds`](#bounds) | Return representation boundaries or zero. |
| [`from_chrono`](#from-chrono) | `static Duration from_chrono(std::chrono::nanoseconds) noexcept`: Convert from chrono nanoseconds. |
| [`to_chrono`](#to-chrono) | `std::chrono::nanoseconds to_chrono() const noexcept`: Convert to chrono nanoseconds. |
| [`nanosecond_count`](#nanosecond-count) | `std::int64_t nanosecond_count() const noexcept`: Read signed nanosecond count. |
| [`checked_arithmetic`](#checked-arithmetic) | Return `nullopt` on overflow or invalid division. |
| [`operators`](#operators) | `operator+, operator-, unary operator-, operator*, operator/, operator+=, operator-=, operator*=, operator/=, operator<=>`: Unchecked arithmetic terminates on invalid results; comparisons order signed counts. |

## Member contracts

### Construction

`Duration() noexcept`

Construct zero duration.

### Units

```cpp
[[nodiscard]] static constexpr Duration nanoseconds(std::int64_t count) noexcept;
[[nodiscard]] static constexpr Duration microseconds(std::int64_t count) noexcept;
[[nodiscard]] static constexpr Duration milliseconds(std::int64_t count) noexcept;
[[nodiscard]] static constexpr Duration seconds(std::int64_t count) noexcept;
[[nodiscard]] static constexpr Duration minutes(std::int64_t count) noexcept;
[[nodiscard]] static constexpr Duration hours(std::int64_t count) noexcept;
[[nodiscard]] static constexpr Duration days(std::int64_t count) noexcept;
```

Construct with named units; scaled overflow terminates.

### Bounds

```cpp
[[nodiscard]] static constexpr Duration zero() noexcept;
[[nodiscard]] static constexpr Duration min() noexcept;
[[nodiscard]] static constexpr Duration max() noexcept;
```

Return representation boundaries or zero.

### From Chrono

`static Duration from_chrono(std::chrono::nanoseconds) noexcept`

Convert from chrono nanoseconds.

### To Chrono

`std::chrono::nanoseconds to_chrono() const noexcept`

Convert to chrono nanoseconds.

### Nanosecond Count

`std::int64_t nanosecond_count() const noexcept`

Read signed nanosecond count.

### Checked Arithmetic

```cpp
[[nodiscard]] constexpr std::optional<Duration> try_add(Duration other) const noexcept;
[[nodiscard]] constexpr std::optional<Duration> try_subtract(Duration other) const noexcept;
[[nodiscard]] constexpr std::optional<Duration> try_multiply(std::int64_t factor) const noexcept;
[[nodiscard]] constexpr std::optional<Duration> try_divide(std::int64_t divisor) const noexcept;
```

Return nullopt on overflow or invalid division.

### Operators

The declaration above gives each arithmetic and comparison overload separately. Binary operators return new values; compound assignments mutate the left value. Invalid arithmetic terminates rather than returning an optional value. Use the checked methods when failure must be handled.

Unchecked arithmetic terminates on invalid results; comparisons order signed counts.

## Example

Checked arithmetic lets the caller handle an unrepresentable value:

```cpp
const auto timeout = vix::Duration::seconds(5);
const auto extension = vix::Duration::milliseconds(250);

if (const auto total = timeout.try_add(extension))
{
    // Use *total as a duration of 5.25 seconds.
}
```

For a complete program, see [time and deadlines](/docs/standard/time/).

## Source code

- [Duration.hpp: public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Duration.hpp#L79)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/time/)
