# Execution model

## Submission and admission

`submit(callable)` and `submit(WorkOptions, callable)` first prepare work state. A successful reservation under the resource's admission mutex is the point at which work becomes accepted. The capacity is the checked sum of `max_concurrency` workers and `max_pending` additional waiting slots. Once committed, a worker may begin executing the callable even before `submit()` returns its handle.

| Submission result | What has happened | Caller responsibility |
| --- | --- | --- |
| `Result<WorkHandle<T>>` success | A capacity slot was reserved, the callable was transferred into work state, and the work was committed to the resource. A worker may already be running it. | Retain the handle if its outcome matters; keep borrowed captures alive until terminal completion. |
| `capacity_exhausted` | No capacity slot was reserved for this attempt. | Apply an admission policy; a blind tight retry can consume CPU without creating capacity. |
| `resource_shutting_down` | Admission was closed before reservation. | Stop submitting to this resource and coordinate with its owner. |
| `deadline_expired` | The absolute deadline was already reached at a submission check. | Treat this attempt as unadmitted; choose a new deadline only if the operation is still wanted. |
| Resource creation or invalid-handle error | Preparation failed or the resource handle cannot accept work. | Inspect the returned error; no work handle exists for this attempt. |

Rejection because of capacity, shutdown or an already expired deadline never invokes the callable and never moves an rvalue callable. An lvalue callable may have been copied during preparation before rejection. Submission also allocates and takes locks, so “does not wait for execution” does not mean lock-free, wait-free or allocation-free. A completed item may briefly remain capacity-accounted until its queue entry is retired.

Successful submission is an ownership boundary for an rvalue callable: its captures move into the accepted work state. A reference capture remains a reference. The caller must keep every referenced object alive until the work reaches terminal completion. If the callable needs to outlive its originating scope, capture owned values or shared ownership instead. Moving or destroying the handle does not terminate accepted work; the work state and resource retain what is needed for its execution.

## Execution and ordering

Workers take accepted work from the resource queue. The current implementation uses a deque and gives ready notification callbacks priority over queued work. Neither FIFO execution nor fair scheduling is part of the public contract. Two accepted callables can run concurrently when there are multiple workers. A callable may submit further work, but waiting on unfinished work from a worker of the same resource returns [`would_deadlock`](/docs/reference/concurrency/errors/would_deadlock/), even if another worker could happen to make progress. Arrange dependencies so the worker returns before another operation must be waited upon.

The queue data structure and current callback preference are implementation details, not promises about a future scheduler. In particular, submission order is not an execution-order guarantee. A callable can finish before the submitting thread observes its handle, and a later admitted callable can run before an earlier one finishes. Use a latch, mutex, condition variable, or another explicit synchronization mechanism when order matters.

There is no suspension or coroutine migration in this API. A callable runs as an ordinary C++ function on a selected worker until it returns or throws. A worker blocked inside user code cannot execute another callable. The separate deadline observer requests expiry handling; it does not execute the work body. Scheduling and expiry observation have no fixed latency guarantee.

No application thread has to pump the resource's worker queue after successful creation: the resource owns its worker threads. An asynchronous work body is still ordinary synchronous C++ while that worker calls it. A blocking system call inside the body occupies that worker. The resource does not create an additional worker for each submitted item, and a deadline cannot forcibly interrupt arbitrary blocking code.

## Work lifecycle

```text
                 +-> running ---------+
accepted/pending |                    +-> completing -> terminal
                 +-> expired/cancelled+
```

Pending work may terminalize without invocation when cancelled, expired or shut down. Running work finishes through its own return or an exception translated in an exception-enabled build. Terminal publication occurs once. `ready()` observes that publication; `wait()` waits for it; `take_completion()` consumes the outcome. “Terminal” means the callable has ended and its captures have been destroyed before publication. It does not mean an attached notification callback has finished; its registration has a separate quiescence boundary.

The phases above are internal work-state terminology. The public handle does not expose a detailed phase enum. A caller can ask whether work is ready, wait for terminal completion, request cancellation, or take the outcome once. A pending cancellation request may synchronously finish the work state without ever invoking the body. A cancellation request made during execution records a cooperative request; the body may still return success. A running deadline similarly requests cancellation rather than terminating the worker.

The terminal publication and successful wait or completion observation synchronize access to the stored outcome. Writes made by the callable before it finishes become visible to an observer that waits for terminal publication. This does not make concurrent unsynchronized access to other shared objects safe while the callable is running. Protect such accesses with ordinary C++ synchronization.

The public status is the three-way [`CompletionStatus`](/docs/reference/standard/enums/completionstatus/) of `Success`, `Failure` or `Cancelled`. There is no public `Pending` completion. A failed `Result<T>` or returned `Completion<T>` from a callable determines the work outcome; a worker exception becomes a failure with [`worker_exception`](/docs/reference/concurrency/errors/worker_exception/) when exceptions are enabled.

## Progress

Workers must remain available and user code must return or cooperate. The resource makes no starvation-freedom or bounded-latency promise. “Accepted” does not mean the result will be successful, and shutdown can cancel pending work before it starts. Blocking in all workers while waiting for other work on the same resource prevents progress; the handle's wait guard detects direct worker waits on unfinished work but cannot detect every application-level dependency cycle.

`shutdown()` closes admission, asks accepted work to stop, and waits for workers, notifications, and the deadline observer to become quiescent. A running callable remains responsible for returning. Destruction of the resource invokes shutdown when needed, so a noncooperative callable can also block destruction. Explicit shutdown lets an external owner inspect errors from an invalid call context; see [capacity and shutdown](/docs/domains/concurrency/capacity-and-shutdown/).

## Source code

- [ExecutionResource.hpp: public declarations and inline submission machinery](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp: worker, deadline, notification and shutdown implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency overview](/docs/domains/concurrency/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Standard time and deadlines](/docs/standard/time/)
- [Platform support](/docs/domains/concurrency/platform-support/)
