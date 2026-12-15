# Standard API Reference

This reference groups the principal Vix Standard contracts by purpose. All are C++20 interfaces in the `vix` namespace; use the individual public headers for targeted includes or `<vix/standard.hpp>` for the umbrella include. The Standard does not establish a required global runtime, nor does it make all target-specific system capabilities available. For conceptual motivation and edge cases follow the linked teaching chapters.

## Errors

```cpp title="Public errors and identity"
#include <vix/ErrorIdentity.hpp>
#include <vix/Error.hpp>

// ErrorIdentity::define<"domain.name">(nonzero_code)
// ErrorIdentity::domain()  -> std::string_view
// ErrorIdentity::code()    -> std::uint32_t
// Error::identity()        -> const ErrorIdentity&
// Error::message()         -> std::string_view
// Error::cause()           -> const Error*
// Error::contexts()        -> std::span<const Error::Context>
```

The domain and code are stable matching keys, while message, context and cause help diagnostics. Errors are values rather than exceptions, and constructing an `Error` does not mean the process crashed. A zero error code is not an admitted identity. See [Errors and Results](/docs/standard/errors-and-results) for correct branching and propagation.

## Results and terminal completions

```cpp title="Public Result and Completion methods"
// Result<T>::operator bool()   -> success check
// Result<T>::value()          -> T& or const T& when successful
// Result<T>::take()           -> T, one-shot successful extraction
// Result<T>::error()          -> Error& or const Error& on failure
// Result<void>::success()     -> Result<void>
// Completion<T>::status()     -> CompletionStatus
// Completion<T>::cancelled()  -> Completion<T>
// Completion<T>::value()      -> T& or const T& on success
// Completion<T>::take()       -> T, one-shot extraction
// Completion<T>::error()      -> Error& or const Error& on failure
// Completion<void>::success() -> Completion<void>
```

`CompletionStatus` has `Success`, `Failure` and `Cancelled`. Accessors must only be invoked for the matching alternative and a taken value must not be extracted again; invalid access is a contract violation. `Result<T>` has no cancelled alternative, and a cancelled completion must not be represented as a fabricated error identity. See [Completion](/docs/standard/completion).

## Duration, clocks and deadlines

```cpp title="Time-related names"
// Duration::nanoseconds / microseconds / milliseconds / seconds
// Duration::minutes / hours / days
// Duration::try_add / try_subtract / try_multiply / try_divide
// Duration::nanosecond_count() / to_chrono() / from_chrono()
// WallClock::now() -> WallInstant
// WallInstant::unix_nanosecond_count()
// MonotonicClock::now() -> MonotonicInstant
// Deadline::at(MonotonicInstant)
// Deadline::after(Duration)
// Deadline::after(MonotonicInstant, Duration)
// Deadline::reached() / remaining()
// Deadline::earliest(optional<Deadline>, optional<Deadline>)
```

Do not compare wall and monotonic instants or serialize monotonic boundaries as shared timestamps. Use `Deadline` to express a boundary, not as a mechanism that itself cancels work. See [Time and deadlines](/docs/standard/time-and-deadlines).

## Cancellation

```cpp title="Public cancellation API"
// CancellationSource::token() -> CancellationToken
// CancellationSource::request_cancel() -> bool
// CancellationSource::is_cancel_requested() -> bool
// CancellationToken::is_cancel_requested() -> bool
// CancellationToken::on_cancel(std::function<void()>)
//     -> CancellationRegistration
// CancellationRegistration::reset() -> void
```

Tokens are observers and sources share request authority through copies. Cancellation callbacks may run synchronously and must be non-throwing; a registration's destructor or reset may wait for a running callback. See [Cancellation](/docs/standard/cancellation) and [Resources and ownership](/docs/standard/resources-and-ownership).
