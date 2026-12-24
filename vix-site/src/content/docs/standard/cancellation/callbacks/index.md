## Cancellation callbacks and lifetime {#callbacks}

[`CancellationToken::on_cancel()`](/docs/reference/standard/types/cancellationtoken/#on-cancel) registers a nonempty `std::function<void()>` and returns a move-only [`CancellationRegistration`](/docs/reference/standard/types/cancellationregistration/). Keep the registration alive while notification is needed. A default token returns an empty registration without invoking the callback.

Callbacks are useful when polling alone cannot wake a blocked component. The callback should signal application-owned state or an operation provider and return promptly. It should not assume that it runs on a dedicated cancellation thread, that the underlying work has stopped, or that it can safely destroy resources still used by that work.

If cancellation was already requested, `on_cancel()` invokes the callback synchronously on the registering thread before returning an empty registration. Otherwise, the first successful request invokes selected callbacks synchronously on the requesting thread. Each callback runs at most once; their order is unspecified. An exception escaping a callback terminates the process. Registration and callback storage may allocate.

| When registration occurs | Thread that invokes the callback | What `on_cancel()` returns |
| --- | --- | --- |
| Before the first request | The thread that wins `request_cancel()`, if still registered | An active registration that controls teardown. |
| After the request | The thread calling `on_cancel()`, before that call returns | An empty registration. |
| On an empty token | No callback is invoked | An empty registration. |

A callback can run before `on_cancel()` returns. Avoid designs that require the returned registration to exist before the callback starts. A later `request_cancel()` returning `false` does not wait for a callback started by a concurrent first request. Do not use that boolean as a completion barrier.

### Late registration {#callbacks--late-registration}

The next program registers **after** requesting cancellation. The callback therefore runs inline during `on_cancel()`; no second request is needed.

**main.cpp**

```cpp
#include <vix/Cancellation.hpp>
#include <vix/Print.hpp>

int main()
{
    vix::CancellationSource source;
    const bool requested = source.request_cancel();
    int notifications = 0;

    auto registration = source.token().on_cancel([&notifications]
    {
        ++notifications;
    });

    (void)registration;
    return vix::print(requested, notifications) ? 0 : 1;
}
```

```console
$ vix main.cpp
true 1
```

The local reference capture is safe here because invocation finishes before `on_cancel()` returns. For a registration installed before a request on another thread, keep captured objects alive until the callback has actually finished.

### Teardown and concurrent invocation {#callbacks--teardown-and-concurrent-invocation}

`reset()` or destruction prevents a new invocation. Outside a cancellation callback, teardown normally waits for a callback already running. From *any* cancellation callback, reset does not wait, avoiding self-deadlock and wait cycles. An invocation already running may continue after such a reset returns and retains its captures until it finishes.

```text
registration alive -> callback eligible
reset before invocation -> callback cannot start
reset outside callbacks while running -> wait for finish
reset from a cancellation callback while running -> return without waiting
```

This last exception is important for a callback that unregisters itself or another callback. If it resets a registration for a callback running concurrently, the callback may still access its captures after reset returns. Keep those captures owned or separately synchronized until all such invocations finish. Destruction of a source does not trigger a callback; destruction of the registration removes its interest in future requests.

Do not hold a lock needed by a callback while calling `request_cancel()`, `on_cancel()` after an existing request, or `reset()` outside callback execution. These calls may execute or wait for user code. Do not move or reset the *same* registration object concurrently without your own synchronization. A registration move transfers teardown responsibility; move assignment first unregisters the destination's old callback.

**main.cpp**

```cpp
#include <vix/Cancellation.hpp>
#include <vix/Print.hpp>

int main()
{
    vix::CancellationSource source;
    int notifications = 0;
    auto registration = source.token().on_cancel([&notifications]
    {
        ++notifications;
    });

    const bool first = source.request_cancel();
    registration.reset();
    const bool second = source.request_cancel();
    return vix::print(first, second, notifications) ? 0 : 1;
}
```

```console
$ vix main.cpp
true false 1
```

The capture remains valid because this scope keeps `notifications` alive until after the callback and registration have finished. In concurrent code, a reference capture requires a stronger lifetime rule. When reset is called inside another callback, it does not wait for a concurrent invocation; keep captured objects alive until that invocation has actually returned. Prefer owned captures or a separately synchronized owner when that cannot be proved.

A callback only signals that a request was observed. It is not evidence that the underlying operation completed. See [cooperative cancellation](/docs/standard/cancellation/) and [terminal outcomes](/docs/standard/completion/).

### Design and failure boundaries {#callbacks--failure-boundaries}

An empty `std::function<void()>` passed to `on_cancel()` violates the contract and terminates the process. This is distinct from a default token, which is a valid empty observer. A callback must not allow an exception to escape: invocation is `noexcept` internally and termination follows. Handle expected failures inside the callback or communicate them through application-owned state; cancellation itself has no Error payload.

Keep callback work bounded. Calling `request_cancel()` can execute every selected callback and block on each one; calling `on_cancel()` after a request can execute one immediately; `reset()` can wait for an in-flight invocation. A lock held across any of these calls can deadlock if a callback needs that lock. The API does not impose callback order or provide a callback executor. [Registration reference](/docs/reference/standard/types/cancellationregistration/#reset) describes teardown precisely.
