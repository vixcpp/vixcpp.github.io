# Completion and cancellation

`<vix/Completion.hpp>` describes a finished operation with one of three states: `CompletionStatus::Success`, `Failure`, or `Cancelled`. A successful `Completion<T>` owns a value, a failure owns an `Error`, and cancellation owns neither. `Completion<void>::success()` and `Completion<T>::cancelled()` make the no-value cases explicit. Constructing a completion from a `Result<T>` preserves success or failure and cannot create cancellation.

Observe `status()` before reading `value()` or `error()`. Like `Result<T>`, a successful payload can be transferred once with `take()`. The status remains `Success` after transfer, but further value access is a contract violation. Completion is terminal evidence; an operation that is still pending needs an operation object or provider contract, not a fabricated success completion.

## Requesting cancellation

`<vix/Cancellation.hpp>` separates cancellation authority from observation. `CancellationSource::token()` gives another component a `CancellationToken`; `request_cancel()` records the request and returns `true` only for the first request. A token remains usable after its source is destroyed because the state is shared. `is_cancel_requested()` observes the request without waiting for operations to finish.

A token can register a callback with `on_cancel()`. If cancellation was already requested, the callback runs synchronously during registration and the returned registration is empty. A live registration must be retired before destroying objects captured by its callback. Callback order is unspecified, and `request_cancel()` can wait while callbacks run. An exception escaping a cancellation callback terminates the process.

Cancellation is cooperative. Requesting it does not safely interrupt arbitrary C++ code, prove that a network operation has retired, or authorize destruction of resources still referenced by a callback. Check the terminal completion and the owning Domain's lifetime contract before freeing an operation's inputs. The [Network](/docs/domains/network/) and [Concurrency](/docs/domains/concurrency/) pages describe their respective ownership rules.
