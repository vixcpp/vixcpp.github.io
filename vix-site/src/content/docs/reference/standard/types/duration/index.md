# vix::Duration

Declared in `<vix/Duration.hpp>`.

## Declaration

```cpp
class Duration;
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
| [`construction`](#construction) | `Duration() noexcept` — Construct zero duration. |
| [`units`](#units) | `static Duration nanoseconds(std::int64_t); static Duration microseconds(std::int64_t); static Duration milliseconds(std::int64_t); static Duration seconds(std::int64_t); static Duration minutes(std::int64_t); static Duration hours(std::int64_t); static Duration days(std::int64_t)` — Construct with named units; scaled overflow terminates. |
| [`bounds`](#bounds) | `static Duration zero() noexcept; static Duration min() noexcept; static Duration max() noexcept` — Return representation boundaries or zero. |
| [`from_chrono`](#from-chrono) | `static Duration from_chrono(std::chrono::nanoseconds) noexcept` — Convert from chrono nanoseconds. |
| [`to_chrono`](#to-chrono) | `std::chrono::nanoseconds to_chrono() const noexcept` — Convert to chrono nanoseconds. |
| [`nanosecond_count`](#nanosecond-count) | `std::int64_t nanosecond_count() const noexcept` — Read signed nanosecond count. |
| [`checked_arithmetic`](#checked-arithmetic) | `std::optional<Duration> try_add(Duration) const noexcept; std::optional<Duration> try_subtract(Duration) const noexcept; std::optional<Duration> try_multiply(std::int64_t) const noexcept; std::optional<Duration> try_divide(std::int64_t) const noexcept` — Return nullopt on overflow or invalid division. |
| [`operators`](#operators) | `operator+, operator-, unary operator-, operator*, operator/, operator+=, operator-=, operator*=, operator/=, operator<=>` — Unchecked arithmetic terminates on invalid results; comparisons order signed counts. |

## Member contracts

### Construction

`Duration() noexcept`

Construct zero duration.

### Units

`static Duration nanoseconds(std::int64_t); static Duration microseconds(std::int64_t); static Duration milliseconds(std::int64_t); static Duration seconds(std::int64_t); static Duration minutes(std::int64_t); static Duration hours(std::int64_t); static Duration days(std::int64_t)`

Construct with named units; scaled overflow terminates.

### Bounds

`static Duration zero() noexcept; static Duration min() noexcept; static Duration max() noexcept`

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

`std::optional<Duration> try_add(Duration) const noexcept; std::optional<Duration> try_subtract(Duration) const noexcept; std::optional<Duration> try_multiply(std::int64_t) const noexcept; std::optional<Duration> try_divide(std::int64_t) const noexcept`

Return nullopt on overflow or invalid division.

### Operators

`operator+, operator-, unary operator-, operator*, operator/, operator+=, operator-=, operator*=, operator/=, operator<=>`

Unchecked arithmetic terminates on invalid results; comparisons order signed counts.

## Example

For a complete compiled example, see [the time chapter](/docs/standard/time/).

## Source code

- [Duration.hpp — public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Duration.hpp)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/time/)
