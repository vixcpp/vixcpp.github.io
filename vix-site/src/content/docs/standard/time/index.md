# Time and deadlines

[`Duration`](/docs/reference/standard/types/duration/) stores a signed 64-bit nanosecond count. It represents an interval, not a calendar timestamp. Factory names state the unit: `nanoseconds`, `microseconds`, `milliseconds`, `seconds`, `minutes`, `hours`, and fixed 24-hour `days`. A zero or negative duration is valid; individual operations decide what such a timeout means. `from_chrono(std::chrono::nanoseconds)` and `to_chrono()` exchange the same unit with the C++ Standard Library.

The range is finite. `try_add`, `try_subtract`, `try_multiply`, and `try_divide` return `std::nullopt` for overflow or invalid division. Ordinary arithmetic operators terminate on an unrepresentable result; division by zero also terminates. Checked division truncates toward zero. Use the checked forms when input can exceed the range. `Duration` is a value type with no owned heap storage.

## Two clock domains

[`MonotonicClock::now()`](/docs/reference/standard/types/monotonicclock/#now) uses the implementation's steady clock. Its [`MonotonicInstant`](/docs/reference/standard/types/monotonicinstant/) is for elapsed intervals and deadlines; a default-constructed instant is zero, not the current time. Consecutive observations may be equal. Values from this clock are meaningful in the same clock domain and process context, not as portable calendar timestamps.

[`WallClock::now()`](/docs/reference/standard/types/wallclock/#now) uses the system clock. [`WallInstant`](/docs/reference/standard/types/wallinstant/) stores signed nanoseconds relative to the Unix epoch and can convert to and from `std::chrono::system_clock::time_point`. System clock adjustment can move it backward or forward. Use wall instants for timestamps; use monotonic instants to measure elapsed time. Checked instant arithmetic returns an optional value, while unchecked arithmetic terminates on overflow.

## Establish a deadline

A [`Deadline`](/docs/reference/standard/types/deadline/) holds a monotonic boundary. `at(instant)` uses an absolute boundary; `after(start, duration)` adds a relative interval to an explicit observation. `after(duration)` reads the clock internally. `try_after` returns `std::nullopt` for an unrepresentable boundary. `reached(now)` tests whether a chosen observation is at or beyond it; `remaining(now)` is zero at and after the boundary. Passing the same `now` to both makes a multi-step decision consistent. A zero or negative interval can create an already-reached deadline.

**main.cpp**

```cpp
#include <vix/Deadline.hpp>
#include <vix/Print.hpp>

int main()
{
    const auto start = vix::MonotonicClock::now();
    const auto deadline = vix::Deadline::after(start, vix::Duration::seconds(2));
    return vix::print(deadline.reached(start), deadline.remaining(start).nanosecond_count()) ? 0 : 1;
}
```

```console
$ vix main.cpp
false 2000000000
```

The explicit observation makes this output deterministic. A call to `remaining()` without a supplied instant reads the clock and would usually produce a smaller value. Use `std::optional<Deadline>` for an operation without a deadline. `earlier` or `earliest` combines constraints by choosing the closer boundary. A deadline does not run a timer, interrupt code, request cancellation, or produce a completion. The operation provider must observe and enforce it; see its Domain contract for the resulting error or cancellation state.

## Source code

- [Duration.hpp: interval construction and checked arithmetic](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Duration.hpp)
- [MonotonicClock.hpp: steady clock](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/MonotonicClock.hpp)
- [MonotonicInstant.hpp: steady instant value](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/MonotonicInstant.hpp)
- [WallClock.hpp: system clock](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/WallClock.hpp)
- [WallInstant.hpp: calendar instant value](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/WallInstant.hpp)
- [Deadline.hpp: monotonic boundaries](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Deadline.hpp)

## Related documentation

- [`Duration` API](/docs/reference/standard/types/duration/)
- [`Deadline` API](/docs/reference/standard/types/deadline/)
- [Completion and cancellation](/docs/standard/completion-cancellation/)
- [Files Domain](/docs/domains/files/)
