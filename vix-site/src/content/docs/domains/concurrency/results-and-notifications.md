# Results and notifications

Submission has two outcomes. A failed `Result<WorkHandle<T>>` means no work was admitted. A successful submission yields a handle, not a successful calculation. The accepted work later publishes one terminal [`Completion<T>`](/docs/reference/standard/types/completion/) with success, failure or cancellation. A callable may return `T`, `void`, `Result<T>` or `Completion<T>`; the resource normalizes these forms. If it accepts both `WorkContext&` and no arguments, the context form is selected. Reference returns, `Error` as successful data and nested result or completion payloads are rejected at compile time. Non-void payloads and callables must be nothrow movable; callables must be nothrow destructible.

[`wait()`](/docs/reference/concurrency/types/workhandle/#wait) reports only that publication occurred; it does not turn a failed completion into a failed wait result. [`try_take_completion()`](/docs/reference/concurrency/types/workhandle/#try-take-completion) returns an empty optional when unfinished. [`take_completion()`](/docs/reference/concurrency/types/workhandle/#take-completion) waits and consumes the outcome once across all handle copies. A default or moved-from handle cannot wait or take.

## Readiness notification

`on_ready(callback)` atomically checks terminal readiness or claims the work item's single callback slot. If already ready, the returned [`ReadySubscription`](/docs/reference/concurrency/types/readysubscription/) reports `already_ready() == true` and the callback is not called. Otherwise, extract its owning [`NotificationRegistration`](/docs/reference/concurrency/types/notificationregistration/) before the subscription is destroyed. A callback runs at most once on a resource worker after work terminalizes; it is never invoked inline during registration. Even a deactivated slot cannot be reused. A work item can be ready while its callback is still queued or running.

The callback takes no arguments and returns `void` or `Result<void>`. Its failure or catchable exception is reported by registration `wait()` or `reset()`, not by the immutable work completion. Registration capacity is bounded separately by the resource's work capacity. Do not block a worker while waiting for unfinished notification work on the same resource.

## Registration lifecycle

```text
work unfinished -> callback slot claimed -> queued after work publication -> running -> done
                                       └─> deactivated ---------------------> quiescent
work already terminal -> already_ready; no callback registration
```

The slot can be claimed only once. `deactivate()` may prevent a queued callback from starting; if it is already running, it continues. `wait()` observes its result without deactivating. `reset()` deactivates and waits for callback and capture destruction, then releases the registration. External destruction also waits for quiescence but cannot report the callback's failure. Calling `reset()` from its own callback returns [`would_deadlock`](/docs/reference/concurrency/errors/would_deadlock/) and leaves the registration for later collection; self-deactivation is nonblocking. Move assignment retires any registration already owned by its destination. Do not move-assign from a context where that retirement would have to wait on the current worker.

A callback may run on a different worker than the work body. It must use normal C++ synchronization for shared state. Callback failures cannot alter the work's already published completion. An accepted callback can still be dispatched during shutdown; shutdown waits for notifications to quiesce.

The following complete program handles both sides of the readiness race. The callback's atomic flag is illustrative; the printed value is the work result.

**main.cpp**

```cpp
#include <atomic>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    std::atomic<bool> notified{false};
    auto created = vix::concurrency::ExecutionResource::create();
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto submitted = resource.submit([]
    {
        return 7;
    });
    if (!submitted)
    {
        return 2;
    }
    auto handle = submitted.take();
    auto observed = handle.on_ready([&]
    {
        notified.store(true);
    });
    if (!observed)
    {
        return 3;
    }
    auto subscription = observed.take();
    if (!subscription.already_ready())
    {
        auto acquired = subscription.take_registration();
        if (!acquired)
        {
            return 4;
        }
        auto registration = acquired.take();
        if (!registration.wait())
        {
            return 5;
        }
    }
    auto completed = handle.take_completion();
    if (!completed || !resource.shutdown())
    {
        return 6;
    }
    return vix::print(completed.value().take()) ? 0 : 7;
}
```

```console
$ vix main.cpp
7
```

The work may already have finished before registration. In that case the callback is correctly skipped and `notified` remains false. If registration was accepted, `wait()` establishes callback quiescence before the local flag is destroyed. Initial compilation may add progress lines to the transcript.
## Source code

- [ExecutionResource.hpp — public declarations and inline submission machinery](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp — worker, deadline, notification and shutdown implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency overview](/docs/domains/concurrency/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Standard time and deadlines](/docs/standard/time/)
- [Platform support](/docs/domains/concurrency/platform-support/)
