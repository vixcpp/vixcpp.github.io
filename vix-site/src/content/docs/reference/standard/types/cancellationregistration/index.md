# vix::CancellationRegistration

Declared in `<vix/Cancellation.hpp>`.

## Declaration

```cpp
class CancellationRegistration;
```

Move-only lifetime handle for a cancellation callback.

Destruction calls `reset()`. Outside callbacks, reset normally waits for a running invocation; within a callback it does not wait. Keep captured objects alive until an already-running callback retires. Do not concurrently reset the same registration without synchronization.

## Contract

| Aspect | Behavior |
| --- | --- |
| Ownership | Move-only RAII owner for one callback registration. A default or moved-from registration is empty. |
| Destruction and reset | Both unregister the callback. Outside callback context, reset normally waits for a running invocation; inside callback context it does not wait. |
| Preconditions | Keep captured resources alive until any already-running invocation is finished. Do not hold a lock needed by the callback when waiting in reset. |
| Thread safety | Teardown coordinates with cancellation; do not concurrently reset or move the same registration object. |
| Failure | Reset is `noexcept`; callback exceptions terminate during invocation. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`construction`](#construction) | `CancellationRegistration() noexcept; CancellationRegistration(CancellationRegistration&&) noexcept` — Create an empty handle or take ownership. |
| [`operator_assign`](#operator-assign) | `CancellationRegistration& operator=(CancellationRegistration&&) noexcept` — Unregister the old callback and adopt the new one. Copying is deleted. |
| [`destruction`](#destruction) | `~CancellationRegistration()` — Unregister on destruction. |
| [`reset`](#reset) | `void reset() noexcept` — Prevent new invocation; wait for a running invocation outside callback context. |

## Member contracts

### Construction

`CancellationRegistration() noexcept; CancellationRegistration(CancellationRegistration&&) noexcept`

Create an empty handle or take ownership.

### Operator Assign

`CancellationRegistration& operator=(CancellationRegistration&&) noexcept`

Unregister the old callback and adopt the new one. Copying is deleted.

### Destruction

`~CancellationRegistration()`

Unregister on destruction.

### Reset

`void reset() noexcept`

Prevent new invocation; wait for a running invocation outside callback context.

## Example

For a complete compiled example, see [the completion and cancellation chapter](/docs/standard/completion-cancellation/).

## Source code

- [Cancellation.hpp — public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Cancellation.hpp)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/completion-cancellation/)
