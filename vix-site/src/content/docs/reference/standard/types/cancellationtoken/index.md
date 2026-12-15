# vix::CancellationToken

Declared in `<vix/Cancellation.hpp>`.

## Declaration

```cpp
class CancellationToken;
```

Read-only observation and callbacks for a cancellation request.

Default token is empty, never reports a request, and returns an empty registration from `on_cancel` without invoking the callback. Copies share state. A moved-from token is empty and follows the default-token behavior. A callback registered after cancellation runs inline. A callback registered before cancellation runs on the requesting thread, at most once, in unspecified order. Exceptions escaping callbacks terminate. The request does not prove an operation has stopped.

## Contract

| Aspect | Behavior |
| --- | --- |
| Construction | Default token is empty; copying shares a source state. |
| Return | `is_cancel_requested()` observes the flag. `on_cancel` returns a move-only registration when active. |
| Preconditions | The callback must be nonempty; an empty callback terminates. |
| Callback timing | A late callback runs inline before registration returns. An earlier callback runs on the first requesting thread; order is unspecified. |
| Lifetime | A default token yields an empty registration. An active registration must outlive callback capture requirements. |
| Thread safety | Shared-state observation and registration coordinate with requests. Concurrent changes to the same token object need synchronization. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`construction`](#construction) | `CancellationToken() noexcept; copy/move constructors and assignments` — Empty or shared-state token. |
| [`is_cancel_requested`](#is-cancel-requested) | `bool is_cancel_requested() const noexcept` — Observe the shared request flag. |
| [`on_cancel`](#on-cancel) | `CancellationRegistration on_cancel(std::function<void()> callback) const` — Register a nonempty callback; returned registration owns its lifetime. |

## Member contracts

### Construction

`CancellationToken() noexcept; copy/move constructors and assignments`

Empty or shared-state token.

### Is Cancel Requested

`bool is_cancel_requested() const noexcept`

Observe the shared request flag.

### On Cancel

`CancellationRegistration on_cancel(std::function<void()> callback) const`

Register a nonempty callback; returned registration owns its lifetime.


## Special members

### Destructor

`~CancellationToken() = default;`

Release one shared-state observer.

## Example

For a complete compiled example, see [the completion and cancellation chapter](/docs/standard/completion-cancellation/).

## Source code

- [Cancellation.hpp — public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Cancellation.hpp)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/completion-cancellation/)
