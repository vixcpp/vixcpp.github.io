# Time

Vix Standard separates an interval, an observation of a clock, and a limit on when work remains useful. This prevents a wall timestamp from accidentally becoming an elapsed-time measurement or a deadline.

| Need | Interface |
| --- | --- |
| Represent an interval | [`Duration`](/docs/reference/standard/types/duration/) |
| Measure elapsed time | [`MonotonicClock`](/docs/reference/standard/types/monotonicclock/) and [`MonotonicInstant`](/docs/reference/standard/types/monotonicinstant/) |
| Record a timestamp | [`WallClock`](/docs/reference/standard/types/wallclock/) and [`WallInstant`](/docs/reference/standard/types/wallinstant/) |
| Bound an operation | [`Deadline`](/docs/reference/standard/types/deadline/) |
| Ask work to stop | [Cancellation](/docs/standard/cancellation/) |

## Durations and arithmetic

`Duration` stores a signed 64-bit nanosecond count. Factories name the input unit: nanoseconds, microseconds, milliseconds, seconds, minutes, hours, and fixed 24-hour days. Zero and negative values are valid intervals. It can convert to and from `std::chrono::nanoseconds` without changing units. The representation is finite: scaling an unrepresentable factory input terminates. Use `try_add`, `try_subtract`, `try_multiply` and `try_divide` when an arithmetic overflow or invalid division is possible. They return `std::nullopt` on failure. The ordinary operators terminate on an unrepresentable result, and division by zero terminates. Checked integer division truncates toward zero. There is no owned heap storage in a `Duration` value.

**main.cpp**

```cpp
#include <vix/Duration.hpp>
#include <vix/Print.hpp>

int main()
{
    const auto budget = vix::Duration::seconds(10);
    const auto used = vix::Duration::milliseconds(750);
    const auto remaining = budget.try_subtract(used);
    if (!remaining)
    {
        return 1;
    }
    return vix::print(remaining->nanosecond_count()) ? 0 : 1;
}
```

```console
$ vix main.cpp
9250000000
```

This is arithmetic on intervals, without reading a clock. For clock observations and their valid scope, see [two clocks](/docs/standard/time/clocks/). To carry the same time limit through several functions, see [deadlines and budgets](/docs/standard/time/deadlines/). The [time API reference](/docs/reference/standard/types/) contains exact overloads and comparisons.
