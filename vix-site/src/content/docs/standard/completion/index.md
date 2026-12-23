# Completion

[`Completion<T>`](/docs/reference/standard/types/completion/) records the final outcome of an operation that can succeed, fail or be cancelled. [`CompletionStatus`](/docs/reference/standard/enums/completionstatus/) names these three terminal states. A success owns `T`, a failure owns [`Error`](/docs/standard/errors/), and a cancellation has neither. [`Completion<void>`](/docs/reference/standard/types/completion-void/) expresses success without a payload.

A completion is not a future, task, operation handle or execution mechanism. It does not represent pending work. The provider of an operation decides when it accepts work, how it runs, and which terminal state it publishes. The Standard only supplies the final value.

## Inspect a terminal outcome

**main.cpp**

```cpp
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

constexpr auto unavailable =
    vix::ErrorIdentity::define<"example.operation">(1);

vix::Completion<int> finish(int mode)
{
    if (mode == 1)
    {
        return vix::Error(unavailable, "resource unavailable");
    }
    if (mode == 2)
    {
        return vix::Completion<int>::cancelled();
    }
    return 7;
}

int main()
{
    for (int mode = 0; mode < 3; ++mode)
    {
        auto completion = finish(mode);
        switch (completion.status())
        {
        case vix::CompletionStatus::Success:
            if (!vix::print("Success", completion.take())) return 1;
            break;
        case vix::CompletionStatus::Failure:
            if (!vix::print("Failure", completion.error().message())) return 1;
            break;
        case vix::CompletionStatus::Cancelled:
            if (!vix::print("Cancelled")) return 1;
            break;
        }
    }
    return 0;
}
```

```console
$ vix main.cpp
Success 7
Failure resource unavailable
Cancelled
```

The function returns a terminal value immediately; it does not start asynchronous work. A real provider might accept a request, start work, observe a [cancellation token](/docs/standard/cancellation/), then publish a completion later. An accepted request is not yet a successful completion. If cancellation and ordinary completion race, the provider's own contract selects the final outcome. Consult [Concurrency](/docs/domains/concurrency/), [Network](/docs/domains/network/) or [Process](/docs/domains/process/) for actual operation contracts.

## Construction and ownership

Construct success from `T`, failure from `Error`, or cancellation with `Completion<T>::cancelled()`. A [`Result<T>`](/docs/reference/standard/types/result/) converts to Success or Failure, never Cancelled. The lvalue conversion copies the active payload or error; the rvalue conversion transfers it. A successful source result must still have an unconsumed payload.

Inspect `status()` before calling `value()`, `take()` or `error()`. The lvalue accessors borrow the active object; `take()` moves a success value once. The success status remains after consumption. Wrong-state or consumed access terminates. Copy construction requires a copyable payload; assignment and default construction are deleted. Construction and movement of `T` follow its exception behavior. The [API reference](/docs/reference/standard/types/completion/) gives the precise overloads.

For an operation with no success value, use `Completion<void>::success()`, `cancelled()`, or construct Failure from `Error`. It has `status()` and `error()` but no `value()` or `take()`. A nested `Completion<Result<U>>` can express a deliberate result payload, but ordinary cancellable operations can usually use `Completion<U>` directly.
