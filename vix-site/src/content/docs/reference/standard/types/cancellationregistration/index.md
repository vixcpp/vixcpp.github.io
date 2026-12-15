# vix::CancellationRegistration

**Header:** `<vix/Cancellation.hpp>` · **Namespace:** `vix`

## Declaration

Public interface excerpt; inline bodies and private callback state are omitted.

```cpp
class CancellationRegistration
{
public:
    CancellationRegistration() noexcept = default;
    CancellationRegistration(const CancellationRegistration &) = delete;
    CancellationRegistration &operator=(const CancellationRegistration &) = delete;
    CancellationRegistration(CancellationRegistration &&other) noexcept;
    CancellationRegistration &operator=(CancellationRegistration &&other) noexcept;
    ~CancellationRegistration();

    void reset() noexcept;
};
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
| [`construction`](#construction) | Default construction creates an empty handle; move construction transfers registration ownership. Copy construction is deleted. |
| [`operator_assign`](#operator-assign) | `CancellationRegistration& operator=(CancellationRegistration&&) noexcept`: Unregister the old callback and adopt the new one. Copying is deleted. |
| [`destruction`](#destruction) | `~CancellationRegistration()`: Unregister on destruction. |
| [`reset`](#reset) | `void reset() noexcept`: Prevent new invocation; wait for a running invocation outside callback context. |

## Member contracts

### Construction

```cpp
CancellationRegistration() noexcept = default;

CancellationRegistration(const CancellationRegistration &) = delete;

CancellationRegistration(CancellationRegistration &&other) noexcept;
```

Create an empty handle or take ownership.

### Operator Assign

```cpp
CancellationRegistration &operator=(const CancellationRegistration &) = delete;

CancellationRegistration &operator=(CancellationRegistration &&other) noexcept;
```

Unregister the old callback and adopt the new one. Copying is deleted.

### Destruction

`~CancellationRegistration()`

Unregister on destruction.

### Reset

`void reset() noexcept`

Prevent new invocation; wait for a running invocation outside callback context.

## Example

```cpp
vix::CancellationSource source;
int calls = 0;

auto registration = source.token().on_cancel([&calls]()
{
    ++calls;
});

registration.reset();
bool first_request = source.request_cancel();
```

In this single-threaded sequence, the callback has been unregistered before the request, so `calls` remains zero. `reset()` can wait when an invocation is already running on another thread; see [completion and cancellation](/docs/standard/completion-cancellation/).

## Source code

- [Cancellation.hpp: registration declaration and inline teardown](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Cancellation.hpp#L228)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/completion-cancellation/)
