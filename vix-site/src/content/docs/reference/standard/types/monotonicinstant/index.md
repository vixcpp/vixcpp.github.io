# vix::MonotonicInstant

**Header:** `<vix/MonotonicInstant.hpp>` · **Namespace:** `vix`

## Declaration

Public interface excerpt; inline bodies and private representation are omitted.

```cpp
class MonotonicInstant
{
public:
    constexpr MonotonicInstant() noexcept = default;
    [[nodiscard]] static constexpr MonotonicInstant min() noexcept;
    [[nodiscard]] static constexpr MonotonicInstant max() noexcept;
    [[nodiscard]] constexpr std::optional<MonotonicInstant>
    try_add(Duration duration) const noexcept;
    [[nodiscard]] constexpr std::optional<MonotonicInstant>
    try_subtract(Duration duration) const noexcept;
    [[nodiscard]] friend constexpr MonotonicInstant operator+(
        MonotonicInstant instant, Duration duration) noexcept;
    [[nodiscard]] friend constexpr MonotonicInstant operator-(
        MonotonicInstant instant, Duration duration) noexcept;
    [[nodiscard]] friend constexpr Duration operator-(
        MonotonicInstant left, MonotonicInstant right) noexcept;
    [[nodiscard]] friend constexpr auto operator<=>(MonotonicInstant, MonotonicInstant) noexcept = default;
};
```

Instant in the process-local steady clock domain.

Default construction is representation zero, not now. No allocation. Persisting or comparing instants across processes is unsupported. Checked arithmetic returns `std::optional`; unrepresentable ordinary arithmetic terminates.

## Contract

| Aspect | Behavior |
| --- | --- |
| Representation | Signed nanosecond point in a process-local steady clock domain; default construction is representation zero. |
| Return | Subtracting two instants yields `Duration`; adding or subtracting a duration yields an instant. |
| Preconditions | Compare or subtract only values from the same monotonic clock domain. Do not persist instants across processes. |
| Failure | Checked shifts return `nullopt` on overflow; unchecked shifts and unrepresentable differences terminate. |
| Ownership | Plain value with no dynamic storage. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`construction`](#construction) | `MonotonicInstant() noexcept`: Zero representation. |
| [`bounds`](#bounds) | Representable extremes. |
| [`checked_arithmetic`](#checked-arithmetic) | Return `nullopt` when the result cannot be represented. |
| [`operators`](#operators) | `operator+(MonotonicInstant, Duration), operator-(MonotonicInstant, Duration), operator-(MonotonicInstant, MonotonicInstant), operator<=>`: Shift an instant or calculate `Duration` between instants; overflow terminates. |

## Member contracts

### Construction

`MonotonicInstant() noexcept`

Zero representation.

### Bounds

```cpp
[[nodiscard]] static constexpr MonotonicInstant min() noexcept;

[[nodiscard]] static constexpr MonotonicInstant max() noexcept;
```

Representable extremes.

### Checked Arithmetic

```cpp
[[nodiscard]] constexpr std::optional<MonotonicInstant>
try_add(Duration duration) const noexcept;

[[nodiscard]] constexpr std::optional<MonotonicInstant>
try_subtract(Duration duration) const noexcept;
```

Return nullopt when the result cannot be represented.

### Operators

`operator+(MonotonicInstant, Duration), operator-(MonotonicInstant, Duration), operator-(MonotonicInstant, MonotonicInstant), operator<=>`

Shift an instant or calculate `Duration` between instants; overflow terminates.

## Example

```cpp
auto started = vix::MonotonicClock::now();
auto later = started.try_add(vix::Duration::milliseconds(1000));

if (later)
{
    auto interval = *later - started;
}
```

`try_add` avoids a contract violation if the shifted instant would overflow. See [time and deadlines](/docs/standard/time/).

## Source code

- [MonotonicInstant.hpp: public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/MonotonicInstant.hpp#L92)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/time/)
