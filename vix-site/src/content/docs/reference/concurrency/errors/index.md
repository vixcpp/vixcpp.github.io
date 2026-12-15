# Concurrency error identities

The Domain uses stable `vix::concurrency::errors` identities rather than string matching. Each identity has domain `vix.concurrency`; the numeric code distinguishes conditions. A failed admission `Result`, accepted work `Completion`, and notification registration `Result` have different observation points.

| Identity | Code | Meaning |
| --- | --- | --- |
| [`invalid_configuration`](/docs/reference/concurrency/errors/invalid_configuration/) | 1 | Invalid native execution resource configuration. |
| [`execution_unavailable`](/docs/reference/concurrency/errors/execution_unavailable/) | 2 | Native concurrent execution is unavailable. |
| [`resource_creation_failed`](/docs/reference/concurrency/errors/resource_creation_failed/) | 3 | The execution resource or submission state could not be created. |
| [`capacity_exhausted`](/docs/reference/concurrency/errors/capacity_exhausted/) | 4 | The execution resource has no remaining admission capacity. |
| [`resource_shutting_down`](/docs/reference/concurrency/errors/resource_shutting_down/) | 5 | The resource is closing to new submissions. |
| [`invalid_work_handle`](/docs/reference/concurrency/errors/invalid_work_handle/) | 6 | A work handle or resource has no valid owning state. |
| [`completion_already_taken`](/docs/reference/concurrency/errors/completion_already_taken/) | 7 | The terminal completion was already consumed. |
| [`would_deadlock`](/docs/reference/concurrency/errors/would_deadlock/) | 8 | A requested blocking wait would deadlock. |
| [`shutdown_from_worker`](/docs/reference/concurrency/errors/shutdown_from_worker/) | 9 | Shutdown was requested on the resource worker thread. |
| [`shutdown_from_cancellation_callback`](/docs/reference/concurrency/errors/shutdown_from_cancellation_callback/) | 10 | Shutdown was requested inside a cancellation callback. |
| [`worker_exception`](/docs/reference/concurrency/errors/worker_exception/) | 11 | An accepted callable threw an exception. |
| [`shutdown_reentrant`](/docs/reference/concurrency/errors/shutdown_reentrant/) | 12 | Shutdown was reentered by its current owner thread. |
| [`notification_exception`](/docs/reference/concurrency/errors/notification_exception/) | 13 | A completion notification callback threw an exception. |
| [`notification_already_registered`](/docs/reference/concurrency/errors/notification_already_registered/) | 14 | A work item already has its one notification registration slot. |
| [`invalid_notification_registration`](/docs/reference/concurrency/errors/invalid_notification_registration/) | 15 | The notification registration is empty or unavailable. |
| [`notification_registration_failed`](/docs/reference/concurrency/errors/notification_registration_failed/) | 16 | The notification callback could not be prepared. |
| [`notification_capacity_exhausted`](/docs/reference/concurrency/errors/notification_capacity_exhausted/) | 17 | The resource has no available notification obligations. |
| [`shutdown_from_notification_callback`](/docs/reference/concurrency/errors/shutdown_from_notification_callback/) | 18 | Shutdown was requested from a resource-owned notification callback. |
| [`deadline_expired`](/docs/reference/concurrency/errors/deadline_expired/) | 19 | A work admission or pending work item exceeded its deadline. |

## Source code

- [ExecutionResource.hpp — public declaration and inline behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp — native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
