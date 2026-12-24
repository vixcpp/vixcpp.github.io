## Monotonic and wall clocks {#clocks}

[`MonotonicClock::now()`](/docs/reference/standard/types/monotonicclock/#now) produces a [`MonotonicInstant`](/docs/reference/standard/types/monotonicinstant/) from the implementation's steady clock. Subtract two observations from the same clock domain to measure elapsed [`Duration`](/docs/reference/standard/types/duration/). Consecutive observations may be equal. A default-constructed instant is zero, not "now". Its origin is not a portable calendar date: do not serialize it as a timestamp or compare observations from unrelated process and clock contexts.

[`WallClock::now()`](/docs/reference/standard/types/wallclock/#now) produces a [`WallInstant`](/docs/reference/standard/types/wallinstant/) with signed nanoseconds relative to the Unix epoch. It converts to and from `std::chrono::sys_time<std::chrono::nanoseconds>`. System-clock corrections can move it forward or backward, so it is useful for timestamps but a poor basis for elapsed-time limits.

**main.cpp**

```cpp
#include <vix/MonotonicClock.hpp>
#include <vix/Print.hpp>
#include <vix/WallClock.hpp>

int main()
{
    const auto start = vix::MonotonicClock::now();
    const auto recorded_at = vix::WallClock::now();
    const auto finish = vix::MonotonicClock::now();
    const auto elapsed = finish - start;
    return vix::print(elapsed.nanosecond_count(),
                      recorded_at.unix_nanosecond_count()) ? 0 : 1;
}
```

```console
$ vix main.cpp
14545 1798048081575805161
```

Both printed numbers depend on the run; this guide makes no claim about their values. The two instant types are deliberately distinct. Checked `try_add` and `try_subtract` on instants return `std::nullopt` if the signed nanosecond result is unrepresentable. Ordinary arithmetic and an overflowing difference terminate. Choose checked forms when inputs are not bounded by your application.

For time limits, use a monotonic [Deadline](/docs/standard/time/#deadlines) rather than repeatedly comparing wall timestamps. For interchange with ordinary C++ code, use the documented `std::chrono` conversions on [Duration](/docs/reference/standard/types/duration/) and [WallInstant](/docs/reference/standard/types/wallinstant/).
