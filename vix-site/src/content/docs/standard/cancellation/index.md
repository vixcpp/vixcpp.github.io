# Cancellation

Stopping an operation safely often requires cooperation. [`CancellationSource`](/docs/reference/standard/types/cancellationsource/) owns the authority to request cancellation; [`CancellationToken`](/docs/reference/standard/types/cancellationtoken/) lets work observe the request; [`CancellationRegistration`](/docs/reference/standard/types/cancellationregistration/) controls a callback's lifetime.

A request records intent. It does not prove that a thread stopped, a resource was released, or a [`Completion`](/docs/standard/completion/) was published as Cancelled. The operation provider defines how and when it stops and which terminal outcome wins when work completes around the same time.

```text
CancellationSource --request_cancel()--> shared request state
                                           |              |
                                    CancellationToken  CancellationToken
                                           |
                                    cooperating operation
                                           |
                              Success / Failure / Cancelled
```

The source owns **request authority**, not the operation. A token observes the shared state but cannot request cancellation. A [`CancellationRegistration`](/docs/reference/standard/types/cancellationregistration/) optionally connects a callback to the same request. None of these objects is a thread handle, executor, timer or pending result.

## Request and observation {#request-and-observation}

Use [`CancellationSource::token()`](/docs/reference/standard/types/cancellationsource/#token) to pass observation authority into an operation. Copies of the source and tokens refer to the same request state. The first [`request_cancel()`](/docs/reference/standard/types/cancellationsource/#request-cancel) changes its flag and returns `true`; subsequent calls return `false`. A token's [`is_cancel_requested()`](/docs/reference/standard/types/cancellationtoken/#is-cancel-requested) reports the flag, including after all sources have been destroyed. It does **not** report whether callbacks or work have finished.

**main.cpp**

```cpp
#include <vix/Cancellation.hpp>
#include <vix/Print.hpp>

int main()
{
    vix::CancellationSource source;
    auto first_token = source.token();
    auto second_token = first_token;

    const bool before = first_token.is_cancel_requested();
    const bool first_request = source.request_cancel();
    const bool second_request = source.request_cancel();
    const bool after = second_token.is_cancel_requested();

    return vix::print(before, first_request, second_request, after) ? 0 : 1;
}
```

```console
$ vix main.cpp
false true false true
```

This program has no work to stop. It demonstrates the shared request state, not an operation's terminal outcome. A default-constructed token is empty: its observation returns `false`, and registering a *valid, nonempty* callback on it yields an empty registration. An empty callback violates the contract even for an empty token. Moving a token leaves an empty token; moving a source leaves a source on which only `token()`, assignment and destruction are suitable until reassignment.

## Cooperative work {#cooperative-work}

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

### Choose the stopping point {#cooperative-work--stopping-point}

A cooperative operation checks its token at points where it can stop safely. A request between two checks may arrive after a side effect. The operation must define whether it completes the current step, discards partial work, returns a partial value under a separate contract, or publishes `Cancelled`. `Completion::cancelled()` constructs an outcome; it does not undo previous work. Callers must not infer that cancellation left files, transactions, sockets or output buffers untouched.

For a loop that owns an output resource, decide when to flush, close or roll back that resource before returning. A callback can notify a blocked provider that a request exists, but only the provider can decide when its operation reaches a safe terminal point. The [Completion guide](/docs/standard/completion/#operation-lifecycle) distinguishes request, progress and terminal outcome.

## Propagation and policy {#propagation-and-policy}

Pass a token by value to nested work when all layers should observe the *same* request. A copy shares the flag and remains cheap compared with creating a new source. Passing an empty token expresses that this call has no cancellation source. If a lower layer needs to report a failure, keep that [`Error`](/docs/reference/standard/types/error/) distinct from a voluntary stop. The higher layer can return a [`Completion`](/docs/reference/standard/types/completion/) with Success, Failure or Cancelled according to its own contract; the token itself does not make that choice.

```text
caller source -> token -> outer operation -> token copy -> inner operation
                            |                              |
                     owns final policy              observes request
```

A request can race with successful completion or with an operational failure. The public cancellation state records only the request; it does not impose priority among terminal outcomes. Document the priority at the operation boundary, especially after external side effects. A deadline is a separate [time constraint](/docs/standard/time/#deadlines); Cancellation has no clock and no automatic timeout. Vix 3.0.2 does not offer a public linked-source primitive or automatic parent/child cancellation graph.

## Lifetime and concurrent use {#lifetime-and-concurrency}

A newly constructed source owns a fresh shared state. Source copies share request authority; tokens share observation state. The first `request_cancel()` returns `true` and invokes callbacks; later calls return `false`. A `false` result does not prove that callbacks started by another thread have finished. A default token has no state and always reports no request. Destroying a source does not request cancellation; a token can outlive it.

After moving a source, `token()` on the moved-from object yields an empty token. Reassign it before calling `request_cancel()` or `is_cancel_requested()` on that object. Independent token copies can be read from different threads, and concurrent request/observation is coordinated. Do not concurrently assign or move the *same* source or token object without synchronization.

Callbacks can shorten response latency, but their teardown and captures require more care. Read [callbacks and lifetime](/docs/standard/cancellation/#callbacks) before using them. State and registrations may allocate; `request_cancel()` may block while callbacks run. The [source](/docs/reference/standard/types/cancellationsource/) and [token](/docs/reference/standard/types/cancellationtoken/) references give exact members.

## Cost and limits {#cost-and-limits}

Creating a source allocates shared state. Copies of a source or token share that state; they do not clone registered callbacks. Registering a callback can allocate for `std::function` and shared callback storage. A request scans the registered callbacks and runs selected callbacks synchronously; its latency depends on user code, so it has no fixed upper bound. A polling worker controls its own check frequency and therefore its response latency. No global cancellation queue, scheduler, fairness guarantee or automatic resource budget is supplied.

`request_cancel()` is `noexcept`, but this does not make arbitrary callback code exception safe. An exception escaping a callback terminates the process. Memory allocation failures at Vix-controlled allocation sites follow its internal allocation policy and are not transformed into a recoverable cancellation result. Application allocations and argument construction retain their ordinary C++ behavior. See [callbacks](/docs/standard/cancellation/#callbacks) for the lifetime rule that matters before capturing a reference.
