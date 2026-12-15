# vix::MonotonicClock

**Header:** `<vix/MonotonicClock.hpp>` · **Namespace:** `vix`

## Declaration

Public interface excerpt; the inline `now()` body is omitted.

```cpp
class MonotonicClock
{
public:
    MonotonicClock() = delete;

    [[nodiscard]] static MonotonicInstant now() noexcept;
};
```

Read the C++ steady clock for elapsed time and deadlines.

This class cannot be constructed. The implementation statically requires `std::chrono::steady_clock::is_steady`. Consecutive readings may compare equal; the numeric origin is opaque.

## Contract

| Aspect | Behavior |
| --- | --- |
| Return | `now()` returns a `MonotonicInstant` from `std::chrono::steady_clock`. |
| Clock contract | The implementation requires a steady clock. Successive calls may return equal instants; numeric origin is opaque. |
| Construction | The class cannot be instantiated. |
| Exceptions and thread safety | `now()` is `noexcept`; independent calls may be made concurrently. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`now`](#now) | `static MonotonicInstant now() noexcept`: Read the steady clock and convert to a monotonic instant. |

## Member contracts

### Now

`static MonotonicInstant now() noexcept`

Read the steady clock and convert to a monotonic instant.

## Example

```cpp
auto started = vix::MonotonicClock::now();

// Perform the work being measured.

auto elapsed = vix::MonotonicClock::now() - started;
```

`elapsed` is a [`vix::Duration`](/docs/reference/standard/types/duration/). It is a measured value, not a guaranteed duration. See [time and deadlines](/docs/standard/time/).

## Source code

- [MonotonicClock.hpp: public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/MonotonicClock.hpp#L82)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/time/)
