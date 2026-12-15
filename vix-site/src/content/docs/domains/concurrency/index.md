# Concurrency

The Concurrency Domain executes submitted C++ callables on an explicitly owned, bounded group of native worker threads. Its public API is in `vix::concurrency` through `<vix/concurrency/ExecutionResource.hpp>` or `<vix/concurrency.hpp>`. The current public model has one execution resource, a handle for accepted work, optional readiness notifications, cooperative cancellation and monotonic deadlines. It is not a general coroutine runtime.

This chapter describes Vix source revision [`1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`](https://github.com/vixcpp/vix/tree/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency). The installed executable used for the examples reports `vix 3.0.0-dev.127227c`; these are separate revisions. The tested platform is Linux x86-64. See [platform support](/docs/domains/concurrency/platform-support/) before relying on another target.

## The programming problem

Concurrency lets operations overlap in time. Parallelism means two operations actually execute at once, which requires available hardware and workers. A program can be concurrent on one thread by interleaving operations, and a concurrent program may never execute two instructions in parallel. This Domain uses native worker threads for accepted callables, but asynchronous programming in general does not require a new thread for every operation.

| Distinction | Meaning for this Domain |
| --- | --- |
| Synchronous call vs asynchronous work | `submit()` returns after an admission decision, while the accepted callable may finish later. Creation, submission, cancellation delivery, waiting, and shutdown can themselves block or take locks. |
| Task vs thread | One accepted callable is a unit of work. A worker thread can execute many callables in sequence; a task is not a dedicated thread. |
| Scheduling vs execution | Acceptance places work under the resource's control. A worker executes it later, or it may already start before `submit()` returns. Admission does not promise successful completion. |
| Suspension vs blocking | This Domain's ordinary callable does not suspend as a coroutine. A blocking call inside it occupies its worker until that call returns. |
| Completion vs success | A terminal [`Completion<T>`](/docs/reference/standard/types/completion/) can hold success, failure, or cancellation. `ready()` means terminal, not successful. |
| Cancellation vs termination | A request can prevent pending invocation or ask a running callable to cooperate. It does not forcibly terminate a running thread or reverse side effects. |

Thread safety concerns permitted concurrent access to a particular object and method. Logical correctness also requires that the program's ordering and state transitions make sense. Two atomic writes can be data-race-free yet still implement an incorrect protocol. Conversely, unsynchronized conflicting C++ accesses create a data race with undefined behavior. The [correctness chapter](/docs/domains/concurrency/correctness-and-troubleshooting/) distinguishes these failures.

## The model in brief

```text
submit callable -> admission decision -> pending or running work
                                            |
                                    terminal Completion<T>
                                            |
                               WorkHandle<T> observation
                                            |
                              optional readiness callback
```

[`ExecutionResource`](/docs/reference/concurrency/types/executionresource/) owns workers and admission capacity. Successful `submit()` returns a [`WorkHandle<T>`](/docs/reference/concurrency/types/workhandle/) that shares one work state with its copies. The work publishes exactly one [`Completion<T>`](/docs/reference/standard/types/completion/): success, failure or cancellation. A result can be consumed only once across all handle copies. Rejected work does not run.

A [cancellation request](/docs/domains/concurrency/cancellation-deadlines/) is not thread termination. An already running callable must check its [`WorkContext`](/docs/reference/concurrency/types/workcontext/) or token and decide how to stop. A deadline that expires during execution likewise requests cancellation; the callable's eventual return remains authoritative.

## How to read the contracts

| Status | Example in this Domain |
| --- | --- |
| Guaranteed by the audited public API | Accepted work publishes one terminal completion; completion consumption is one-shot across handle copies; submission can reject when capacity is full. |
| Current implementation detail | The native resource currently uses a deque and prioritizes ready notification callbacks when choosing queue work. Do not rely on that order. |
| Application responsibility | Keep borrowed captures alive until the work or callback is quiescent; synchronize mutable state shared between workers. |
| Unsupported | Coroutine awaiting, task groups, priorities, channels and forced interruption are absent from this public API. |
| Unspecified | Worker assignment, execution order, fairness and bounded scheduling latency are not promised. |
| Unverified here | Runtime behavior beyond the locally tested Linux x86-64 configuration requires separate platform qualification. |

“Unspecified” is not the same as C++ undefined behavior. A data race or dangling reference in application code can cause undefined behavior; an unspecified worker order merely means several valid orders are permitted.

## Read this in order

- [Getting started](/docs/domains/concurrency/getting-started/) builds and observes one work item.
- [Execution model](/docs/domains/concurrency/execution-model/) explains admission, scheduling, state transitions and progress.
- [Ownership and synchronization](/docs/domains/concurrency/ownership-and-synchronization/) covers captures, handles, memory visibility and thread safety.
- [Results and notifications](/docs/domains/concurrency/results-and-notifications/) separates work completion from callback completion.
- [Cancellation and deadlines](/docs/domains/concurrency/cancellation-deadlines/) describes races and cooperative stopping.
- [Capacity and shutdown](/docs/domains/concurrency/capacity-and-shutdown/) covers saturation, rejected work and resource quiescence.
- [Correctness and troubleshooting](/docs/domains/concurrency/correctness-and-troubleshooting/) addresses deadlocks, races and failure classification.
- [Platform support](/docs/domains/concurrency/platform-support/) states the validation boundary.
- [API reference](/docs/domains/concurrency/api-reference/) indexes every public type, member and error identity.

## What Concurrency does not supply

The audited public API has no coroutine awaiter, task group, public scheduler, priority queue, channel, lock, condition variable, future or detached task API. Use ordinary C++ synchronization and ownership facilities where they fit. Other Vix Domains may have their own operation models; their use of Standard results or deadlines does not mean they run on this resource's workers.

## Source code

- [ExecutionResource.hpp: public declarations and inline submission machinery](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp: worker, deadline, notification and shutdown implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

- [concurrency.hpp: public umbrella include](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency.hpp)

## Related documentation

- [Getting started](/docs/domains/concurrency/getting-started/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Standard time and deadlines](/docs/standard/time/)
- [Platform support](/docs/domains/concurrency/platform-support/)
