## Cancellation callbacks and lifetime {#callbacks}

[`CancellationToken::on_cancel()`](/docs/reference/standard/types/cancellationtoken/#on-cancel) registers a nonempty `std::function<void()>` and returns a move-only [`CancellationRegistration`](/docs/reference/standard/types/cancellationregistration/). Keep the registration alive while notification is needed. A default token returns an empty registration without invoking the callback.

If cancellation was already requested, `on_cancel()` invokes the callback synchronously on the registering thread before returning an empty registration. Otherwise, the first successful request invokes selected callbacks synchronously on the requesting thread. Each callback runs at most once; their order is unspecified. An exception escaping a callback terminates the process. Registration and callback storage may allocate.

### Teardown and concurrent invocation {#callbacks--teardown-and-concurrent-invocation}

`reset()` or destruction prevents a new invocation. Outside a cancellation callback, teardown normally waits for a callback already running. From *any* cancellation callback, reset does not wait, avoiding self-deadlock and wait cycles. An invocation already running may continue after such a reset returns and retains its captures until it finishes.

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
