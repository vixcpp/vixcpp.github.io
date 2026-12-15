# vix::MonotonicInstant

Declared in `<vix/MonotonicInstant.hpp>`.

## Declaration

```cpp
class MonotonicInstant;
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
| [`construction`](#construction) | `MonotonicInstant() noexcept` — Zero representation. |
| [`bounds`](#bounds) | `static MonotonicInstant min() noexcept; static MonotonicInstant max() noexcept` — Representable extremes. |
| [`checked_arithmetic`](#checked-arithmetic) | `std::optional<MonotonicInstant> try_add(Duration) const noexcept; std::optional<MonotonicInstant> try_subtract(Duration) const noexcept` — Return nullopt when the result cannot be represented. |
| [`operators`](#operators) | `operator+(MonotonicInstant, Duration), operator-(MonotonicInstant, Duration), operator-(MonotonicInstant, MonotonicInstant), operator<=>` — Shift an instant or calculate `Duration` between instants; overflow terminates. |

## Member contracts

### Construction

`MonotonicInstant() noexcept`

Zero representation.

### Bounds

`static MonotonicInstant min() noexcept; static MonotonicInstant max() noexcept`

Representable extremes.

### Checked Arithmetic

`std::optional<MonotonicInstant> try_add(Duration) const noexcept; std::optional<MonotonicInstant> try_subtract(Duration) const noexcept`

Return nullopt when the result cannot be represented.

### Operators

`operator+(MonotonicInstant, Duration), operator-(MonotonicInstant, Duration), operator-(MonotonicInstant, MonotonicInstant), operator<=>`

Shift an instant or calculate `Duration` between instants; overflow terminates.

## Example

For a complete compiled example, see [the time chapter](/docs/standard/time/).

## Source code

- [MonotonicInstant.hpp — public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/MonotonicInstant.hpp)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/time/)
