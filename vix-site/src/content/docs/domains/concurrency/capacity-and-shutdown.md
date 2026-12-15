# Capacity and shutdown

[`ExecutionResource::Options`](/docs/reference/concurrency/types/executionresource-options/) selects `max_concurrency` work workers and `max_pending` additional accepted slots. Defaults are one and zero. Zero workers, arithmetic overflow and sizes unsupported by the implementation return [`invalid_configuration`](/docs/reference/concurrency/errors/invalid_configuration/). A native resource also creates one private deadline observer, so the worker count is not the total thread count. Capacity bounds accepted work and notification obligations, not memory consumed by user code. There is no blocking admission or automatic backpressure queue. A full resource returns [`capacity_exhausted`](/docs/reference/concurrency/errors/capacity_exhausted/); the caller chooses whether, when and how to retry.

This program holds the only worker so the second submission is deterministically rejected.

**main.cpp**

```cpp
#include <latch>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    using vix::concurrency::ExecutionResource;
    std::latch started(1);
    std::latch release(1);
    auto created = ExecutionResource::create({1, 0});
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto first = resource.submit([&]
    {
        started.count_down();
        release.wait();
    });
    if (!first)
    {
        return 2;
    }
    started.wait();
    auto second = resource.submit([]
    {
    });
    bool full = !second && second.error().identity() == vix::concurrency::errors::capacity_exhausted;
    release.count_down();
    auto completion = first.value().take_completion();
    if (!completion || !resource.shutdown())
    {
        return 3;
    }
    return vix::print(full ? "capacity exhausted" : "unexpected admission") ? 0 : 4;
}
```

```console
$ vix main.cpp
capacity exhausted
```

Initial compilation may add progress lines. This is an admission error, not a failed work completion. A terminal item may briefly occupy capacity until retired by a worker, so `ready()` does not guarantee an immediately free slot.

## Shutdown boundary

`shutdown()` closes admission, waits for in-progress accepted submissions to commit, requests cancellation of accepted work, prevents pending work from starting where possible, drains notifications and joins resource threads. Multiple external callers can call shutdown concurrently and converge on the same quiescent result. A running callable or cancellation callback that does not finish can keep shutdown blocked indefinitely. There is no forced thread termination. After successful shutdown, existing handles remain usable for terminal observation.

`is_shutdown()` only reports admission closure or a moved-from resource. It does not wait for work or callbacks. A submission after closure returns [`resource_shutting_down`](/docs/reference/concurrency/errors/resource_shutting_down/). Calling shutdown from the resource's worker, cancellation callback or notification callback returns a specific error; recursive shutdown on its owner thread is also rejected. Destruction of a live resource in such a context is fatal because the destructor cannot return an error. Keep an external owner and arrange for it to invoke and check shutdown.

## What shutdown preserves

Shutdown does not discard a terminal result or invalidate an existing handle. It does reject new admission after closure. It waits for accepted submissions still committing, running callables, pending entries, notifications and the private observer before reporting success. Pending work is cancelled if shutdown reaches it before execution; running work receives a request and retains authority over its eventual outcome. Notification callbacks already registered for accepted work are included in the quiescence boundary. A registration on existing pending or running work can still be admitted after closure begins; shutdown waits for that obligation too.

The shutdown operation is synchronous. It cannot force a blocked system call or an infinite loop in application code to return, and it cannot guarantee a bounded completion time. Plan external ownership so the resource outlives every work item and callback, then call `shutdown()` from a thread that is not one of its workers. The destructor invokes shutdown if needed; use explicit shutdown when its return value matters. A `CancellationToken` deliberately retained by application code can accept a later application-owned callback after resource shutdown. That callback follows Standard cancellation rules and is outside the resource-owned notification boundary.

A request to shut down can race with a pending item's deadline, so its final completion may be cancellation or deadline failure. Do not assume that shutdown rewrites an already terminal outcome.
## Source code

- [ExecutionResource.hpp — public declarations and inline submission machinery](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp — worker, deadline, notification and shutdown implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency overview](/docs/domains/concurrency/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Standard time and deadlines](/docs/standard/time/)
- [Platform support](/docs/domains/concurrency/platform-support/)
