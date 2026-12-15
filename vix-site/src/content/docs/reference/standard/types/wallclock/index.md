# vix::WallClock

Declared in `<vix/WallClock.hpp>`.

## Declaration

```cpp
class WallClock;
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
| [`now`](#now) | `static WallInstant now() noexcept` — Read the system clock as a wall instant. |

## Member contracts

### Now

`static WallInstant now() noexcept`

Read the system clock as a wall instant.

## Example

For a complete compiled example, see [the time chapter](/docs/standard/time/).

## Source code

- [WallClock.hpp — public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/WallClock.hpp)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/time/)
