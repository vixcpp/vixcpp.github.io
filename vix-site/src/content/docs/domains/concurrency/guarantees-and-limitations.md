## Concurrency guarantees and limitations {#guarantees-and-limitations}

Concurrency is a bounded native callable executor with explicit ownership. The [approved contracts](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/CONCURRENCY_CONTRACTS.md) define its public guarantees. The reference describes each [type](/docs/reference/concurrency/types/) and [error identity](/docs/reference/concurrency/errors/) separately.

| Established guarantee | Design consequence |
| --- | --- |
| Admission is bounded by `max_concurrency + max_pending` and synchronized with shutdown closure. | A failed [`submit()`](/docs/reference/concurrency/types/executionresource/#submit) has no accepted work. The application must regulate demand. |
| Accepted work has one terminal [`Completion<T>`](/docs/reference/standard/types/completion/). | A successful admission or wait does not mean successful work. |
| A handle can be copied, but its completion can be taken once. | Coordinate consumers or let one owner take the value. |
| A pending cancellation or expiry may finish work without invocation. | Side-effect-free cancellation is possible only before invocation wins the race. |
| A running deadline or cancellation request is cooperative. | The callable may still return success, fail or continue running. |
| Terminal observation synchronizes publication of work effects. | It does not authorize unsynchronized conflicting access during execution. |
| Successful shutdown establishes resource-owned quiescence. | `is_shutdown()` only reports admission closure. |

### Conditions the application must handle {#guarantees-and-limitations--conditions-the-application-must-handle}

A rejected rvalue callable is not moved or invoked for capacity, shutdown and already-expired deadline failures; an lvalue may have been copied during preparation. An accepted callable owns its captures, but references and views still borrow external storage. A notification has a separate lifetime from work completion. Cancellation callbacks may run synchronously on the requesting thread and block it. Callback error handling differs between Standard cancellation and Concurrency readiness notifications.

Worker assignment, execution order, fairness, a fixed latency for deadline observation and hard real-time behavior are not specified. The native provider's current queue shape or dispatch preference is an implementation detail. This freedom is different from C++ undefined behavior: a data race or dangling capture remains a program error.

### Outside the public domain {#guarantees-and-limitations--outside-the-public-domain}

There is no global runtime, public scheduler or worker-pool type, task group, structured concurrency scope, work priority, channel, coroutine awaiter for work handles, or forced interruption of a running callable. Concurrency does not convert blocking I/O into nonblocking I/O. It does not protect application shared state, cap the bytes in a capture or result, or guarantee shutdown finishes if user code blocks indefinitely.

On Linux, macOS, Windows and supported Android targets, the native provider uses worker threads and a private deadline observer. On WASI Preview 2, [`ExecutionResource::create()`](/docs/reference/concurrency/types/executionresource/#create) returns [`execution_unavailable`](/docs/reference/concurrency/errors/execution_unavailable/); it does not provide autonomous native execution. Source availability and runtime qualification are different; see [platform support](/docs/domains/concurrency/#platform-support).

### Failure boundaries {#guarantees-and-limitations--failure-boundaries}

Creation and admission report [`Result<T>`](/docs/reference/standard/types/result/) failures. Accepted work reports a [`Completion<T>`](/docs/reference/standard/types/completion/) failure or cancellation. A readiness callback reports its own error through [`NotificationRegistration::wait()`](/docs/reference/concurrency/types/notificationregistration/#wait) or [`reset()`](/docs/reference/concurrency/types/notificationregistration/#reset). Catchable callable exceptions become [`worker_exception`](/docs/reference/concurrency/errors/worker_exception/) in exception-enabled builds; catchable readiness callback exceptions become [`notification_exception`](/docs/reference/concurrency/errors/notification_exception/). Invalid lifetime or forbidden destruction contexts can terminate instead of returning a recoverable error. Allocation exhaustion follows Standard policy; no universal recovery promise is made.
