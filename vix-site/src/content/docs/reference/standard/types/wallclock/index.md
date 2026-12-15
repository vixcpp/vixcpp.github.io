# vix::WallClock

**Header:** `<vix/WallClock.hpp>` · **Namespace:** `vix`

## Declaration

Public interface excerpt; the inline `now()` body is omitted.

```cpp
class WallClock
{
public:
    WallClock() = delete;

    [[nodiscard]] static WallInstant now() noexcept;
};
```

Read the system clock for wall timestamps.

This class cannot be constructed. The system clock can be adjusted; do not use it to enforce elapsed deadlines.

## Contract

| Aspect | Behavior |
| --- | --- |
| Return | `now()` reads `std::chrono::system_clock` and returns `WallInstant`. |
| Clock contract | The system clock can move backward or forward due to adjustment. |
| Construction | The class cannot be instantiated. |
| Use | Choose `MonotonicClock` for elapsed time and deadlines. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`now`](#now) | `static WallInstant now() noexcept`: Read the system clock as a wall instant. |

## Member contracts

### Now

`static WallInstant now() noexcept`

Read the system clock as a wall instant.

## Example

```cpp
auto observed = vix::WallClock::now();
auto unix_nanoseconds = observed.unix_nanosecond_count();
```

The value reflects a system-clock observation; it is not suitable for measuring an elapsed timeout. See [time and deadlines](/docs/standard/time/).

## Source code

- [WallClock.hpp: public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/WallClock.hpp#L79)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/time/)
