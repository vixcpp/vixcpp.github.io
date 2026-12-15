# Completion and cancellation

Some operations have three terminal outcomes: success, failure, or cancellation. [`Completion<T>`](/docs/reference/standard/types/completion/) records one of those outcomes. It is a completed value, not a future or an operation handle. [`CompletionStatus`](/docs/reference/standard/enums/completionstatus/) tells the caller which state is present. A successful completion owns `T`, a failed completion owns an [`Error`](/docs/reference/standard/types/error/), and a cancelled completion owns neither. `Completion<void>` expresses success without a payload. Constructing a completion from a [`Result<T>`](/docs/reference/standard/types/result/) can represent success or failure, but never invents cancellation.

**main.cpp**

```cpp
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

int main()
{
    vix::Completion<int> finished(7);
    if (finished.status() != vix::CompletionStatus::Success)
    {
        return 1;
    }
    return vix::print(finished.take()) ? 0 : 1;
}
```

```console
$ vix main.cpp
7
```

Check `status()` before `value()` or `error()`. [`take()`](/docs/reference/standard/types/completion/#take) transfers the successful payload once. Its status remains `Success` after transfer, but the value is consumed. Wrong-state access and a second take terminate. A completion cannot be default constructed; class assignment is deleted. Copy construction depends on the payload type. A completion's outcome is distinct from a process exit status.

## Cooperative cancellation

[`CancellationSource`](/docs/reference/standard/types/cancellationsource/) owns authority to request cancellation. Its [`token()`](/docs/reference/standard/types/cancellationsource/#token) gives an operation a [`CancellationToken`](/docs/reference/standard/types/cancellationtoken/) that can observe the request. The first `request_cancel()` returns `true`; subsequent calls return `false`. Source and token share state, so a token can outlive its source. A moved-from source has no shared state; `token()` then yields an empty token, but assign a valid source before calling `request_cancel()` or `is_cancel_requested()` on the moved-from source. Destroying the source does not request cancellation. A default-constructed token has no state and reports no request; `on_cancel` on that token returns an empty registration without invoking the callback.

**main.cpp**

```cpp
#include <vix/Cancellation.hpp>
#include <vix/Print.hpp>

int main()
{
    vix::CancellationSource source;
    auto token = source.token();
    int notifications = 0;
    auto registration = token.on_cancel([&notifications]
    {
        ++notifications;
    });
    const bool first = source.request_cancel();
    const bool second = source.request_cancel();
    return vix::print(first, second, token.is_cancel_requested(), notifications) ? 0 : 1;
}
```

```console
$ vix main.cpp
true false true 1
```

The request records intent; an operation must check the token or register a callback and decide how to stop safely. It does not kill a thread or process, close resources automatically, or prove that in-flight work is finished. If work completes before noticing the request, its provider determines the terminal completion according to that operation's contract. Do not infer `Cancelled` solely from the token state.

## Callback lifetime and concurrency

`token.on_cancel(callback)` returns a move-only [`CancellationRegistration`](/docs/reference/standard/types/cancellationregistration/). The callback runs at most once. If the token is already cancelled, registration invokes the callback inline and returns an empty registration. Otherwise, the first request invokes registered callbacks on the requesting thread; their order is unspecified. A callback that throws out of the invocation terminates the process.

Destroying or resetting a registration prevents a new callback invocation. Outside a cancellation callback, reset normally waits for an invocation already running. Inside any cancellation callback, it does not wait, avoiding callback wait cycles; an already-running invocation may still be using captured objects. Keep captures alive until that invocation has retired. Do not hold a lock needed by the callback while waiting in `reset()`.

Concurrent request and observation are coordinated through shared state. Independent token copies may be used by different threads. Concurrent mutation of the *same* registration or source object still needs synchronization. Registration and callback storage may allocate; the API makes no allocation-free promise. See each Domain's operation lifetime rules before destroying buffers or handles after cancellation.

## Source code

- [Completion.hpp — terminal outcomes and payload access](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Completion.hpp)
- [Cancellation.hpp — shared request state and callback registration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Cancellation.hpp)

## Related documentation

- [`Completion<T>` API](/docs/reference/standard/types/completion/)
- [`Completion<void>` API](/docs/reference/standard/types/completion-void/)
- [`CancellationToken` API](/docs/reference/standard/types/cancellationtoken/)
- [Results and errors](/docs/standard/results-errors/)
- [Concurrency Domain](/docs/domains/concurrency/)
- [Network Domain](/docs/domains/network/)
