# Cancellation

Stopping an operation safely often requires cooperation. [`CancellationSource`](/docs/reference/standard/types/cancellationsource/) owns the authority to request cancellation; [`CancellationToken`](/docs/reference/standard/types/cancellationtoken/) lets work observe the request; [`CancellationRegistration`](/docs/reference/standard/types/cancellationregistration/) controls a callback's lifetime.

A request records intent. It does not prove that a thread stopped, a resource was released, or a [`Completion`](/docs/standard/completion/) was published as Cancelled. The operation provider defines how and when it stops and which terminal outcome wins when work completes around the same time.

## Share a request state

**main.cpp**

```cpp
#include <vix/Cancellation.hpp>
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

vix::Completion<int> count_until_cancelled(vix::CancellationToken token)
{
    int completed = 0;
    for (int step = 0; step < 10; ++step)
    {
        if (token.is_cancel_requested())
        {
            return vix::Completion<int>::cancelled();
        }
        ++completed;
    }
    return completed;
}

int main()
{
    vix::CancellationSource source;
    auto token = source.token();
    auto completed = count_until_cancelled(token);
    if (completed.status() != vix::CompletionStatus::Success ||
        !vix::print("Success", completed.take()))
    {
        return 1;
    }

    const bool requested = source.request_cancel();
    auto cancelled = count_until_cancelled(token);
    if (!requested || cancelled.status() != vix::CompletionStatus::Cancelled)
    {
        return 2;
    }
    return vix::print("Cancelled") ? 0 : 1;
}
```

```console
$ vix main.cpp
Success 10
Cancelled
```

This example's provider deliberately chooses Cancelled if it sees a request before a step. A different provider may define a different race policy. Checking the token periodically gives work a chance to release its own resources before publishing a terminal outcome.

## Lifetime and concurrent use

A newly constructed source owns a fresh shared state. Source copies share request authority; tokens share observation state. The first `request_cancel()` returns `true` and invokes callbacks; later calls return `false`. A `false` result does not prove that callbacks started by another thread have finished. A default token has no state and always reports no request. Destroying a source does not request cancellation; a token can outlive it.

After moving a source, `token()` on the moved-from object yields an empty token. Reassign it before calling `request_cancel()` or `is_cancel_requested()` on that object. Independent token copies can be read from different threads, and concurrent request/observation is coordinated. Do not concurrently assign or move the *same* source or token object without synchronization.

Callbacks can shorten response latency, but their teardown and captures require more care. Read [callbacks and lifetime](/docs/standard/cancellation/callbacks/) before using them. State and registrations may allocate; `request_cancel()` may block while callbacks run. The [source](/docs/reference/standard/types/cancellationsource/) and [token](/docs/reference/standard/types/cancellationtoken/) references give exact members.
