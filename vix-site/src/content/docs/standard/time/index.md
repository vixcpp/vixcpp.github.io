# Time and deadlines

`<vix/Duration.hpp>` stores a signed nanosecond count. Named constructors such as `Duration::milliseconds(250)`, `seconds(2)`, and `minutes(1)` make units explicit. `to_chrono()` and `from_chrono()` connect it to `std::chrono::nanoseconds`. `try_add()`, `try_subtract()`, `try_multiply()`, and `try_divide()` return `std::optional<Duration>` so callers can handle arithmetic that cannot be represented. Do not assume an unchecked numeric conversion has the same contract as these checked operations.

`MonotonicClock::now()` returns a `MonotonicInstant` for measuring elapsed time and setting deadlines. `WallClock::now()` returns a `WallInstant` for calendar-facing timestamps. Wall time can change when the system clock is adjusted; use monotonic time for operation expiry and elapsed measurements.

```cpp
#include <vix/Deadline.hpp>

int main()
{
    const auto deadline = vix::Deadline::after(vix::Duration::seconds(2));
    if (deadline.reached())
    {
        return 1;
    }
    return deadline.remaining().nanosecond_count() > 0 ? 0 : 2;
}
```

`Deadline::at()` accepts an absolute monotonic boundary. `after(start, duration)` and `after(duration)` create relative deadlines. `reached()` and `remaining()` can use an explicit observed instant so several decisions share the same clock reading. `earlier()` selects the tighter of two deadlines. A deadline expresses when work is no longer useful; it is not a guarantee that arbitrary application code can be forcibly stopped at that instant. Each Domain specifies how it observes a deadline and retires its operation.
