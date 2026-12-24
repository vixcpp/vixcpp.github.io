## Memory and resources {#memory-and-resources}

[`ExecutionResource::Options`](/docs/reference/concurrency/types/executionresource-options/) bounds the number of accepted work items to the checked sum `max_concurrency + max_pending`. The default is one work worker and no additional pending slot. A native resource also owns a private deadline-observer thread. Creating several independent resources therefore multiplies native workers, observer threads, synchronization objects and queues. Select worker counts for the application's workload; there is no promised optimal value or scheduling fairness.

### Capacity is not a memory budget {#memory-and-resources--capacity-is-not-a-memory-budget}

Each accepted item owns work state and a callable, including its captured objects. A terminal result or error may stay stored until consumed. Notification callbacks and their captures have separate state and quiescence. An application can capture a large `std::vector`, return another large value, or keep a handle alive after shutdown. A limit of ten accepted items gives no fixed byte bound on any of these allocations. Budget the maximum capture size, result size and number of outstanding handles in addition to admission capacity.

Callable preparation, work-state construction, notification registration and error context may allocate. The domain does not promise allocation-free or lock-free submission, observation, cancellation or shutdown. Recoverable preparation failures can produce [`resource_creation_failed`](/docs/reference/concurrency/errors/resource_creation_failed/) or [`notification_registration_failed`](/docs/reference/concurrency/errors/notification_registration_failed/) where specified; the Standard's allocation policy still applies to exhaustion that cannot be represented as an error.

### Blocking workers and backpressure {#memory-and-resources--blocking-workers-and-backpressure}

A worker blocked in file I/O, a system call or a condition-variable wait cannot execute another work item until it returns. A pending item's deadline does not create a replacement worker. With all workers blocked, accepted work and notifications may wait. Arrange independent progress when a callable waits on work from another component; never wait on unfinished work from the same resource worker, which [`WorkHandle::wait()`](/docs/reference/concurrency/types/workhandle/#wait) rejects with [`would_deadlock`](/docs/reference/concurrency/errors/would_deadlock/).

When [`submit()`](/docs/reference/concurrency/types/executionresource/#submit) returns [`capacity_exhausted`](/docs/reference/concurrency/errors/capacity_exhausted/), choose an application policy: reject a new request, pause production, queue it in a separately bounded application structure, or retry after a work item has been retired. `ready()` means terminal publication, not immediate release of an admission slot. A tight retry loop can waste CPU. No blocking submission, unbounded queue, automatic retry or built-in work-stealing policy is provided.

### Shutdown cost {#memory-and-resources--shutdown-cost}

[`shutdown()`](/docs/reference/concurrency/types/executionresource/#shutdown) closes admission and waits for accepted work, synchronous cancellation callbacks, notifications and threads to become quiescent. It may wait indefinitely when user code does not return. A work deadline is not a shutdown deadline. Keep an external owner, design bounded or cooperative work, and arrange cleanup of borrowed data only after the appropriate work or notification boundary. The [capacity guide](/docs/domains/concurrency/#capacity-and-shutdown) explains the admission and shutdown transitions in detail.
