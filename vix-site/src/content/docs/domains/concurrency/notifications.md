## Readiness notifications {#notifications}

A work handle can be ready while an application still needs to react to its completion. [`WorkHandle<T>::on_ready()`](/docs/reference/concurrency/types/workhandle/#on-ready) atomically checks readiness and, if unfinished, claims the work item's one notification slot. This closes the gap between a separate `ready()` check and a later registration: work could finish between those calls.

### The two outcomes of registration {#notifications--the-two-outcomes-of-registration}

| `on_ready()` result | What to do |
| --- | --- |
| Failed `Result` | Inspect the identity, such as [`notification_already_registered`](/docs/reference/concurrency/errors/notification_already_registered/) or [`notification_capacity_exhausted`](/docs/reference/concurrency/errors/notification_capacity_exhausted/). No new registration is owned. |
| [`ReadySubscription::already_ready()`](/docs/reference/concurrency/types/readysubscription/#already-ready) is true | Work was terminal at the atomic check. The callback will not run. Observe or consume the work completion directly. |
| `already_ready()` is false | Call [`take_registration()`](/docs/reference/concurrency/types/readysubscription/#take-registration) once and keep the returned [`NotificationRegistration`](/docs/reference/concurrency/types/notificationregistration/) until callback quiescence. |

The callback runs at most once, on a resource worker after the work completion is published. It does not run inline during registration and need not run on the worker that executed the callable. A false `already_ready()` says the callback was registered; the work may become ready immediately afterward. The single slot cannot be reused even after deactivation. Destroying a subscription that still owns a registration deactivates it. Notification obligations are bounded by resource work capacity.

### Callback result and lifetime {#notifications--callback-result-and-lifetime}

A callback accepts no arguments and returns `void` or [`Result<void>`](/docs/reference/standard/types/result/). A returned error or catchable exception is recorded on the registration; it never changes the already published work completion. An exception becomes [`notification_exception`](/docs/reference/concurrency/errors/notification_exception/) in an exception-enabled build. Standard cancellation callbacks have different rules: they execute synchronously on the cancellation-request thread, and an escaping exception follows the Standard's fatal callback policy.

[`NotificationRegistration::deactivate()`](/docs/reference/concurrency/types/notificationregistration/#deactivate) prevents a not-yet-started callback when possible and returns without waiting; a callback already running may continue. [`wait()`](/docs/reference/concurrency/types/notificationregistration/#wait) waits for dispatch or deactivation and reports callback failure without deactivating. [`reset()`](/docs/reference/concurrency/types/notificationregistration/#reset) deactivates, waits for callback and capture-destructor quiescence, then releases the registration. External destruction performs quiescent deactivation but cannot return a callback error. Keep borrowed callback captures alive until wait, reset or destruction has completed, not merely until the work handle reports ready.

A callback may call `deactivate()` on its own registration. Self-`reset()` cannot wait for itself and returns [`would_deadlock`](/docs/reference/concurrency/errors/would_deadlock/), retaining the registration for an external owner. Moving or destroying the registration while a method accesses that same C++ object needs external exclusion. Its state methods can overlap on a live object. Do not let a resource worker destroy an unrelated live registration if doing so would have to wait for another callback; that unsafe context can terminate the process.

The [complete example on the historical results and notifications route](/docs/domains/concurrency/#results-and-notifications) handles both readiness branches. [Practical examples](/docs/domains/concurrency/#practical-examples) shows an invoked callback and a callback error with observed terminal output.

### Deactivate before publication {#notifications--deactivate-before-publication}

This complete program keeps the only worker inside its callable, registers a callback, then calls [`deactivate()`](/docs/reference/concurrency/types/notificationregistration/#deactivate) before releasing the worker. [`reset()`](/docs/reference/concurrency/types/notificationregistration/#reset) waits for callback quiescence before the captured atomic flag leaves scope. The observed output is false because the callback never began. This ordering is established by latches, not by a delay. A callback already running when deactivated could still finish. The program exited with status zero on Linux x86-64 with Vix 3.0.2.

**main.cpp**

```cpp
#include <atomic>
#include <latch>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    std::latch started(1);
    std::latch release(1);
    std::atomic<bool> called{false};
    auto created = vix::concurrency::ExecutionResource::create();
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto submitted = resource.submit([&]
    {
        started.count_down();
        release.wait();
    });
    if (!submitted)
    {
        return 2;
    }
    auto handle = submitted.take();
    started.wait();
    auto observed = handle.on_ready([&]
    {
        called.store(true);
    });
    if (!observed)
    {
        release.count_down();
        return 3;
    }
    auto subscription = observed.take();
    if (subscription.already_ready())
    {
        release.count_down();
        return 4;
    }
    auto acquired = subscription.take_registration();
    if (!acquired)
    {
        release.count_down();
        return 5;
    }
    auto registration = acquired.take();
    registration.deactivate();
    release.count_down();
    auto quiesced = registration.reset();
    auto completion = handle.take_completion();
    auto stopped = resource.shutdown();
    if (!quiesced || !completion || !stopped)
    {
        return 6;
    }
    return vix::print("callback called:", called.load()) ? 0 : 7;
}
```

```console
$ vix main.cpp
callback called: false
```
