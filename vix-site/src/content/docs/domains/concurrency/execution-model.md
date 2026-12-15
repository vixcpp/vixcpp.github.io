# Execution model

## Submission and admission

`submit(callable)` and `submit(WorkOptions, callable)` first prepare work state. A successful reservation under the resource's admission mutex is the point at which work becomes accepted. The capacity is the checked sum of `max_concurrency` workers and `max_pending` additional waiting slots. Once committed, a worker may begin executing the callable even before `submit()` returns its handle.

Rejection because of capacity, shutdown or an already expired deadline never invokes the callable and never moves an rvalue callable. An lvalue callable may have been copied during preparation before rejection. Submission also allocates and takes locks, so “does not wait for execution” does not mean lock-free, wait-free or allocation-free. A completed item may briefly remain capacity-accounted until its queue entry is retired.

## Execution and ordering

Workers take accepted work from the resource queue. The current implementation uses a deque and gives ready notification callbacks priority over queued work. Neither FIFO execution nor fair scheduling is part of the public contract. Two accepted callables can run concurrently when there are multiple workers. A callable may submit further work, but waiting on unfinished work from a worker of the same resource returns [`would_deadlock`](/docs/reference/concurrency/errors/would_deadlock/), even if another worker could happen to make progress. Arrange dependencies so the worker returns before another operation must be waited upon.

There is no suspension or coroutine migration in this API. A callable runs as an ordinary C++ function on a selected worker until it returns or throws. A worker blocked inside user code cannot execute another callable. The separate deadline observer requests expiry handling; it does not execute the work body. Scheduling and expiry observation have no fixed latency guarantee.

## Work lifecycle

```text
                 +-> running ---------+
accepted/pending |                    +-> completing -> terminal
                 +-> expired/cancelled+
```

Pending work may terminalize without invocation when cancelled, expired or shut down. Running work finishes through its own return or an exception translated in an exception-enabled build. Terminal publication occurs once. `ready()` observes that publication; `wait()` waits for it; `take_completion()` consumes the outcome. “Terminal” means the callable has ended and its captures have been destroyed before publication. It does not mean an attached notification callback has finished; its registration has a separate quiescence boundary.

The public status is the three-way [`CompletionStatus`](/docs/reference/standard/enums/completionstatus/) of `Success`, `Failure` or `Cancelled`. There is no public `Pending` completion. A failed `Result<T>` or returned `Completion<T>` from a callable determines the work outcome; a worker exception becomes a failure with [`worker_exception`](/docs/reference/concurrency/errors/worker_exception/) when exceptions are enabled.

## Progress

Workers must remain available and user code must return or cooperate. The resource makes no starvation-freedom or bounded-latency promise. “Accepted” does not mean the result will be successful, and shutdown can cancel pending work before it starts. Blocking in all workers while waiting for other work on the same resource prevents progress; the handle's wait guard detects direct worker waits on unfinished work but cannot detect every application-level dependency cycle.
## Source code

- [ExecutionResource.hpp — public declarations and inline submission machinery](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp — worker, deadline, notification and shutdown implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency overview](/docs/domains/concurrency/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Standard time and deadlines](/docs/standard/time/)
- [Platform support](/docs/domains/concurrency/platform-support/)
