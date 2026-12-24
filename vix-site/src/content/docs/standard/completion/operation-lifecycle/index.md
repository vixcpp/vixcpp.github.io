## Completion and operation lifecycle {#operation-lifecycle}

An operation handle may represent work that has not started or is still running. A Completion represents its **final** outcome. Publishing that value to another thread requires a separate handoff mechanism. Constructing `Completion<T>::cancelled()` neither requests cancellation nor stops running work.

```text
Operation handle → provider runs work → one terminal Completion
                 ↑ request and deadline policy belong to the provider
```

### Cooperative cancellation {#operation-lifecycle--cooperative-cancellation}

[`CancellationSource`](/docs/reference/standard/types/cancellationsource/) requests cancellation, [`CancellationToken`](/docs/reference/standard/types/cancellationtoken/) lets work observe the request, and Completion records the selected final outcome. This deterministic example needs no thread.

**main.cpp**

```cpp
#include <vix/Cancellation.hpp>
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

vix::Completion<int> calculate(vix::CancellationToken token)
{
    if (token.is_cancel_requested())
    {
        return vix::Completion<int>::cancelled();
    }
    return 42;
}

int main()
{
    vix::CancellationSource source;
    (void)source.request_cancel();
    auto completion = calculate(source.token());
    return vix::print(completion.status() == vix::CompletionStatus::Cancelled) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
true
```

A request and a terminal Cancelled outcome are different facts. An operation can reach Success before observing the request; it can also have performed partial work before publishing Cancelled. The provider's contract determines how it resolves a race among completion, failure, cancellation, and deadlines. Completion cannot retroactively change its status.

### Deadlines and Domain APIs {#operation-lifecycle--deadlines-and-domain-apis}

[`Deadline`](/docs/reference/standard/types/deadline/) is not a member of Completion. A provider may report an expired deadline as Failure with an Error, as Cancelled, or still publish an already terminal Success, according to that operation's contract. Completion has no `Timeout` status or clock.

Vix Network's [`run()`](/docs/reference/network/functions/run/) returns `Result<Completion<T>>` for an `Operation<T>`. The **outer** Result reports whether running the executor itself succeeded; only after that succeeds can the caller inspect the **inner** terminal Completion of network work. Do not collapse the two layers into a single boolean check. `Completion<Result<U>>` is different: its inner Result is an intentional successful payload, for example a per-item report inside an overall successful batch.

`std::future` and `std::promise` provide other mechanisms for delivery and waiting. A Completion is neither a future nor a promise. It has no callback, continuation, executor, queue, start method, or cancellation source.
