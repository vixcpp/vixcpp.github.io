# Concurrency

Concurrency executes C++ callables on an explicitly owned, bounded native execution resource. Use it when independent computations or blocking operations should progress on workers while the caller continues. The domain is part of the published Vix 3.0.2 SDK, uses [Standard results](/docs/standard/results/) and [completions](/docs/standard/completion/), and imposes no global runtime.

Create an [`ExecutionResource`](/docs/reference/concurrency/types/executionresource/), submit work, retain its [`WorkHandle<T>`](/docs/reference/concurrency/types/workhandle/), and inspect the terminal outcome. The resource controls admission and workers; the application controls captured-object lifetime, synchronization, demand, and shutdown. A blocking callable occupies one worker. Submission guarantees neither parallel execution nor success.

```text
caller -- submit() --> bounded admission -- accepted --> worker
                         |                         |       |
                         +-- rejected Result        |    callable
                                                   |       |
WorkHandle<T> <-- shared observation --------------+-- Completion<T>
       |
       +-- optional readiness notification on a resource worker
```

<a id="the-programming-problem"></a><a id="the-model-in-brief"></a>
## Public concepts

The namespace is `vix::concurrency`. Include `<vix/concurrency.hpp>` or `<vix/concurrency/ExecutionResource.hpp>`.

| Interface | Responsibility |
| --- | --- |
| [`ExecutionResource`](/docs/reference/concurrency/types/executionresource/) | Own workers, bounded admission and shutdown. |
| [`ExecutionResource::Options`](/docs/reference/concurrency/types/executionresource-options/) | Select worker count and pending capacity. |
| [`WorkHandle<T>`](/docs/reference/concurrency/types/workhandle/) | Observe, cancel and consume one accepted work item. |
| [`WorkContext`](/docs/reference/concurrency/types/workcontext/) | Let a running callable observe cooperative cancellation. |
| [`WorkOptions`](/docs/reference/concurrency/types/workoptions/) | Attach an optional absolute deadline. |
| [`ReadySubscription`](/docs/reference/concurrency/types/readysubscription/) | Report atomic already-ready observation or hold a registration. |
| [`NotificationRegistration`](/docs/reference/concurrency/types/notificationregistration/) | Control callback lifetime and observe its separate result. |

<a id="how-to-read-the-contracts"></a><a id="read-this-in-order"></a>
## Learn the model

- [Getting started](/docs/domains/concurrency/#getting-started) runs a callable and introduces a native project.
- [Execution model](/docs/domains/concurrency/#execution-model) separates admission, invocation and publication.
- [Work and results](/docs/domains/concurrency/#work-and-results) explains callable forms and one-shot values.
- [Capacity and shutdown](/docs/domains/concurrency/#capacity-and-shutdown) covers saturation and quiescence.
- [Cancellation and deadlines](/docs/domains/concurrency/#cancellation-deadlines) distinguishes pending and running work.
- [Notifications](/docs/domains/concurrency/#notifications) explains callbacks and their own lifetime boundary.
- [Ownership and synchronization](/docs/domains/concurrency/#ownership-and-synchronization) covers captures and thread safety.
- [Memory and resources](/docs/domains/concurrency/#memory-and-resources) helps plan capacity and blocking workloads.
- [Guarantees and limitations](/docs/domains/concurrency/#guarantees-and-limitations) supports adoption decisions.
- [Troubleshooting](/docs/domains/concurrency/#correctness-and-troubleshooting), [platform support](/docs/domains/concurrency/#platform-support) and the [API reference](/docs/reference/concurrency/) provide focused answers.

<a id="what-concurrency-does-not-supply"></a>
Concurrency depends on Standard, not on Files, Process or Network. A callable may use another domain under that domain's own contracts. [Network](/docs/domains/network/) has its own progress model; putting a blocking call on a worker does not make that call nonblocking.

<a id="source-code"></a><a id="related-documentation"></a>
