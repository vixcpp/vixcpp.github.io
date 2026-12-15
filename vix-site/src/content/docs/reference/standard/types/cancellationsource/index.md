# vix::CancellationSource

Declared in `<vix/Cancellation.hpp>`.

## Declaration

```cpp
class CancellationSource;
```

Authority to request cooperative cancellation.

Copies share cancellation state. Destruction alone does not request cancellation. After a move, the source object is empty; `token()` returns an empty token in that state, but `request_cancel()` and `is_cancel_requested()` require a valid source assignment first. Request and observation coordinate across threads; simultaneous mutation of the same source object requires external synchronization. Initial state construction can allocate.

## Contract

| Aspect | Behavior |
| --- | --- |
| Construction | Each default construction allocates an independent shared cancellation state; copies share that state. |
| Return | `token()` shares observation access. The first `request_cancel()` returns true; later requests return false. |
| Lifetime | Destroying a source releases its ownership but does not request cancellation; surviving tokens remain usable. |
| Thread safety | Concurrent request and observation are coordinated. Mutating the same source object via assignment or move needs synchronization. |
| Blocking and exceptions | The first request invokes callbacks synchronously and can wait for them. Escaping callback exceptions terminate. |
| Guarantee | A recorded request does not establish that an operation has stopped or returned a cancelled completion. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`construction`](#construction) | `CancellationSource(); copy/move constructors and assignments` — Create or share cancellation state. |
| [`token`](#token) | `CancellationToken token() const noexcept` — Give an observer a token sharing the state. |
| [`request_cancel`](#request-cancel) | `bool request_cancel() const noexcept` — Record the first request and invoke callbacks. Returns true only for the first request. |
| [`is_cancel_requested`](#is-cancel-requested) | `bool is_cancel_requested() const noexcept` — Observe whether a request was recorded. |

## Member contracts

### Construction

`CancellationSource(); copy/move constructors and assignments`

Create or share cancellation state.

### Token

`CancellationToken token() const noexcept`

Give an observer a token sharing the state.

### Request Cancel

`bool request_cancel() const noexcept`

Record the first request and invoke callbacks. Returns true only for the first request.

### Is Cancel Requested

`bool is_cancel_requested() const noexcept`

Observe whether a request was recorded.


## Special members

### Destructor

`~CancellationSource() = default;`

Release one shared-state owner without requesting cancellation.

## Example

For a complete compiled example, see [the completion and cancellation chapter](/docs/standard/completion-cancellation/).

## Source code

- [Cancellation.hpp — public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Cancellation.hpp)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/completion-cancellation/)
