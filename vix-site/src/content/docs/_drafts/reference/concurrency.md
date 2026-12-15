# Concurrency API Reference

`<vix/concurrency.hpp>` includes the current public Concurrency API, primarily defined in `<vix/concurrency/ExecutionResource.hpp>`. It exposes an explicitly owned bounded execution resource rather than a universal Vix runtime. Submitted work returns a typed handle, terminal results use `Completion<T>`, and ready callbacks are governed by one-shot notification registrations. This reference lists the public entry points and recognized error identities; the full behavioral discussion is in the [Concurrency chapter](/docs/domains/concurrency).

## Resources and submission

```cpp title="Public resource and work API — signature guide"
ExecutionResource::Options {
    std::size_t max_concurrency{1};
    std::size_t max_pending{0};
};
ExecutionResource::create() -> Result<ExecutionResource>
ExecutionResource::create(Options) -> Result<ExecutionResource>
ExecutionResource::submit(callable) -> Result<WorkHandle<T>>
ExecutionResource::submit(WorkOptions, callable) -> Result<WorkHandle<T>>
ExecutionResource::shutdown() -> Result<void>
ExecutionResource::is_shutdown() -> bool
WorkOptions::deadline -> std::optional<vix::Deadline>
WorkContext::cancellation_token() -> vix::CancellationToken
WorkContext::stop_requested() -> bool
```

The return type `T` is deduced from a callable's supported plain, `void`, `Result<T>` or `Completion<T>` return form. Work may accept `WorkContext&` or no arguments; the context form is preferred when both can be invoked. Admission rejects invalid capacity, shutdown state, full capacity and already-expired deadlines according to the published identities. A callable and its successful result must satisfy the header's move/destruction constraints.

## Work handles and notification registration

```cpp title="Handle and notification summary"
WorkHandle<T>::valid() -> bool
WorkHandle<T>::ready() -> bool
WorkHandle<T>::request_cancel() -> bool
WorkHandle<T>::wait() -> Result<void>
WorkHandle<T>::try_take_completion() -> Result<std::optional<Completion<T>>>
WorkHandle<T>::take_completion() -> Result<Completion<T>>
WorkHandle<T>::on_ready(callback) -> Result<ReadySubscription>
ReadySubscription::already_ready() -> bool
ReadySubscription::take_registration() -> Result<NotificationRegistration>
NotificationRegistration::valid() -> bool
NotificationRegistration::deactivate() -> void
NotificationRegistration::wait() -> Result<void>
NotificationRegistration::reset() -> Result<void>
```

`WorkHandle<T>` can be copied, but completion extraction is one-shot across the shared underlying work. Notifications are one-shot and have independent callback results; a failed callback does not retroactively change the work's result. `deactivate()` is nonblocking and cannot guarantee an in-progress callback has finished with its captures. `wait()`, `reset()` and registration destruction have important quiescence and deadlock restrictions; read the teaching chapter before using callbacks to coordinate resource shutdown.

## Published error identities

The identities below belong to `vix::concurrency::errors`. They are not interchangeable with the general `Error` object; a caller should use them for stable matching and preserve diagnostic context for people.

| Identity | Code |
| --- | ---: |
| `invalid_configuration` | 1 |
| `execution_unavailable` | 2 |
| `resource_creation_failed` | 3 |
| `capacity_exhausted` | 4 |
| `resource_shutting_down` | 5 |
| `invalid_work_handle` | 6 |
| `completion_already_taken` | 7 |
| `would_deadlock` | 8 |
| `shutdown_from_worker` | 9 |
| `shutdown_from_cancellation_callback` | 10 |
| `worker_exception` | 11 |
| `shutdown_reentrant` | 12 |
| `notification_exception` | 13 |
| `notification_already_registered` | 14 |
| `invalid_notification_registration` | 15 |
| `notification_registration_failed` | 16 |
| `notification_capacity_exhausted` | 17 |
| `shutdown_from_notification_callback` | 18 |
| `deadline_expired` | 19 |


## Deadline and platform semantics

A pending task that expires may fail with `deadline_expired` without invoking its callable; a running task receives cooperative cancellation and preserves its actual outcome. WASI Preview 2 does not provide this native worker execution resource and returns `execution_unavailable` on creation. `is_shutdown()` indicates admission closure rather than complete quiescence, and shutdown from resource-owned callbacks is constrained to avoid self-deadlock. See [Portability](/docs/portability) and [Resources and ownership](/docs/standard/resources-and-ownership).
