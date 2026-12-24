## Deadlines and shared time budgets {#deadlines}

A [`Deadline`](/docs/reference/standard/types/deadline/) is a monotonic boundary. Create one with `at(instant)`, `after(start, duration)` or `after(duration)`. The last form reads the monotonic clock itself. A zero or negative duration may create a boundary already reached. `reached(now)` tests a supplied observation; `remaining(now)` returns zero at or after the boundary. Using one observation for both makes a decision internally consistent.

A deadline is a value, not a timer. It does not wake work, request [cancellation](/docs/standard/cancellation/), or create a [completion](/docs/standard/completion/). The operation provider must observe and enforce it.

### Pass one budget through several steps {#deadlines--pass-one-budget-through-several-steps}

If an overall task has ten seconds, do not give each step a fresh ten-second timeout. Create one deadline and pass it to each step. If the first step takes three seconds and the second takes four, the later steps inherit only the remaining budget.

**main.cpp**

```cpp
#include <vix/Deadline.hpp>
#include <vix/Print.hpp>

bool do_step(vix::Deadline deadline)
{
    const auto now = vix::MonotonicClock::now();
    if (deadline.reached(now))
    {
        return false;
    }
    const auto budget = deadline.remaining(now);
    return budget.nanosecond_count() > 0;
}

bool do_work(vix::Deadline deadline)
{
    return do_step(deadline) && do_step(deadline);
}

int main()
{
    const auto start = vix::MonotonicClock::now();
    const auto deadline = vix::Deadline::try_after(start, vix::Duration::seconds(10));
    if (!deadline)
    {
        return 2;
    }
    return vix::print(do_work(*deadline)) ? 0 : 1;
}
```

```console
$ vix main.cpp
true
```

The displayed `true` is from one run; a delay long enough to reach the deadline could produce `false`. The example checks before each step; it does not interrupt a step that is already running. The result of `do_work` is a policy of this example, not a universal timeout outcome. Real providers specify their own response to expiry and cancellation.

### Combine constraints safely {#deadlines--combine-constraints-safely}

`try_after(start, duration)` returns `std::nullopt` if the boundary cannot be represented. The unchecked `after` forms terminate on overflow. Represent no deadline with `std::optional<Deadline>`. `earlier(left, right)` chooses the closer of two present deadlines; `earliest(optional_left, optional_right)` also handles absent constraints. Passing the earlier parent/child boundary prevents a child from extending the parent's budget.

A deadline's boundary is a `MonotonicInstant`, meaningful only in its clock context. A `WallInstant` is for timestamps, not this limit. The exact factory and arithmetic contracts are in the [Deadline API](/docs/reference/standard/types/deadline/).
