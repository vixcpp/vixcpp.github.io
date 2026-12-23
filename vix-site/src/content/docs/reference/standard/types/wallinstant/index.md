# vix::WallInstant

**Header:** `<vix/WallInstant.hpp>` · **Namespace:** `vix`

## Declaration

Public interface excerpt; inline bodies and private representation are omitted.

```cpp
class WallInstant
{
public:
    constexpr WallInstant() noexcept = default;
    [[nodiscard]] static constexpr WallInstant from_unix_nanoseconds(
        std::int64_t count) noexcept;
    [[nodiscard]] static constexpr WallInstant from_chrono(
        std::chrono::sys_time<std::chrono::nanoseconds> value) noexcept;
    [[nodiscard]] constexpr std::int64_t unix_nanosecond_count() const noexcept;
    [[nodiscard]] constexpr std::chrono::sys_time<std::chrono::nanoseconds>
    to_chrono() const noexcept;
    [[nodiscard]] constexpr std::optional<WallInstant>
    try_add(Duration duration) const noexcept;
    [[nodiscard]] constexpr std::optional<WallInstant>
    try_subtract(Duration duration) const noexcept;
    [[nodiscard]] friend constexpr WallInstant operator+(
        WallInstant instant, Duration duration) noexcept;
    [[nodiscard]] friend constexpr WallInstant operator-(
        WallInstant instant, Duration duration) noexcept;
    [[nodiscard]] friend constexpr Duration operator-(
        WallInstant left, WallInstant right) noexcept;
    [[nodiscard]] friend constexpr auto operator<=>(WallInstant, WallInstant) noexcept = default;
};
```

Signed nanoseconds since the Unix epoch.

Default construction represents the epoch. Negative counts precede it. No timezone is stored. System-clock observations can move in either direction. Checked arithmetic returns optional; unchecked overflow terminates.

## Contract

| Aspect | Behavior |
| --- | --- |
| Representation | Signed nanoseconds since the Unix epoch. Default construction is the epoch; negative values precede it. |
| Interop | `from_chrono` and `to_chrono` exchange nanosecond `std::chrono::sys_time`. |
| Return | Subtracting instants yields `Duration`; shifting by `Duration` yields a wall instant. |
| Failure | Checked shifts return `nullopt`; unchecked overflow terminates. |
| Clock behavior | Wall instants have no timezone and do not imply monotonic clock observations. |
| Ownership | Plain value with no dynamic storage. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`construction`](#construction) | `WallInstant() noexcept`: Construct epoch timestamp. |
| [`from_unix_nanoseconds`](#from-unix-nanoseconds) | `static WallInstant from_unix_nanoseconds(std::int64_t) noexcept`: Construct from signed epoch nanoseconds. |
| [`from_chrono`](#from-chrono) | `static WallInstant from_chrono(std::chrono::sys_time<std::chrono::nanoseconds>) noexcept`: Construct from a chrono system timestamp. |
| [`unix_nanosecond_count`](#unix-nanosecond-count) | `std::int64_t unix_nanosecond_count() const noexcept`: Read epoch nanoseconds. |
| [`to_chrono`](#to-chrono) | `std::chrono::sys_time<std::chrono::nanoseconds> to_chrono() const noexcept`: Convert to chrono system timestamp. |
| [`checked_arithmetic`](#checked-arithmetic) | Return `nullopt` on overflow. |
| [`operators`](#operators) | `operator+(WallInstant, Duration), operator-(WallInstant, Duration), operator-(WallInstant, WallInstant), operator<=>`: Shift or compare wall instants; difference is `Duration`; overflow terminates. |

## Member contracts

### Construction

`WallInstant() noexcept`

Construct epoch timestamp.

### From Unix Nanoseconds

`static WallInstant from_unix_nanoseconds(std::int64_t) noexcept`

Construct from signed epoch nanoseconds.

### From Chrono

`static WallInstant from_chrono(std::chrono::sys_time<std::chrono::nanoseconds>) noexcept`

Construct from a chrono system timestamp.

### Unix Nanosecond Count

`std::int64_t unix_nanosecond_count() const noexcept`

Read epoch nanoseconds.

### To Chrono

`std::chrono::sys_time<std::chrono::nanoseconds> to_chrono() const noexcept`

Convert to chrono system timestamp.

### Checked Arithmetic

```cpp
[[nodiscard]] constexpr std::optional<WallInstant>
try_add(Duration duration) const noexcept;

[[nodiscard]] constexpr std::optional<WallInstant>
try_subtract(Duration duration) const noexcept;
```

Return nullopt on overflow.

### Operators

`operator+(WallInstant, Duration), operator-(WallInstant, Duration), operator-(WallInstant, WallInstant), operator<=>`

Shift or compare wall instants; difference is `Duration`; overflow terminates.

## Example

```cpp
auto observed = vix::WallClock::now();
auto standard_time = observed.to_chrono();
auto restored = vix::WallInstant::from_chrono(standard_time);
```

The conversion preserves the represented nanosecond count. The underlying system clock can still be adjusted; see [time and deadlines](/docs/standard/time/).

## Source code

- [WallInstant.hpp: public declaration and inline implementation](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/standard/include/vix/WallInstant.hpp#L93)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/time/)
