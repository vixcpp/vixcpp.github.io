# vix::concurrency::NotificationRegistration

Declared in `<vix/concurrency/ExecutionResource.hpp>`. Unique owner of a one-shot completion callback.

## Public declaration

```cpp
class NotificationRegistration
{
public:
    NotificationRegistration() noexcept = default;
    NotificationRegistration(const NotificationRegistration&) = delete;
    NotificationRegistration& operator=(const NotificationRegistration&) = delete;
    NotificationRegistration(NotificationRegistration&&) noexcept;
    NotificationRegistration& operator=(NotificationRegistration&&) noexcept;
    ~NotificationRegistration();

    [[nodiscard]] bool valid() const noexcept;
    void deactivate() noexcept;
    [[nodiscard]] Result<void> reset();
    [[nodiscard]] Result<void> wait() const;

private:
    // Owning notification state and implementation access omitted here.
};
```

## Contract

Move-only. The callback can run on a resource worker after terminal work publication. Its result is separate from work completion. Captured referents must survive until callback quiescence. State methods may overlap on a live object; moving or destroying the same C++ object must not race with them.

## Public interface

| Member | Declaration |
| --- | --- |
| [`construction`](#construction) | Empty default state; unique move ownership; copying is deleted. |
| [`valid`](#valid) | `bool valid() const noexcept;` |
| [`deactivate`](#deactivate) | `void deactivate() noexcept;` |
| [`reset`](#reset) | `Result<void> reset();` |
| [`wait`](#wait) | `Result<void> wait() const;` |
| [`destruction`](#destruction) | `~NotificationRegistration();` |

## Member contracts

### Construction

The public declaration above lists each special member separately.

Default construction is invalid. Move transfers ownership. Move assignment first retires the previous registration and can terminate if that would require unsafe self-wait.

### Valid

`bool valid() const noexcept;`

True when this object still holds registration state; a completed callback can still leave it valid.

### Deactivate

`void deactivate() noexcept;`

Requests nonblocking deactivation. Prevents a callback that has not begun when possible; an already running callback may finish. Does not make borrowed captures safe to destroy.

### Reset

`Result<void> reset();`

Deactivates and waits for callback and capture-destructor quiescence, then invalidates this object. Reports callback error or [`would_deadlock`](/docs/reference/concurrency/errors/would_deadlock/) if called from its own callback; on self-call it retains the registration.

### Wait

`Result<void> wait() const;`

Waits for dispatch completion or deactivation without itself deactivating. Reports callback failure or [`invalid_notification_registration`](/docs/reference/concurrency/errors/invalid_notification_registration/)/[`would_deadlock`](/docs/reference/concurrency/errors/would_deadlock/) as applicable.

### Destruction

`~NotificationRegistration();`

Deactivates and externally waits for quiescence; destructor cannot report callback failure. Self-destruction by its own callback is nonblocking. Destruction on a resource worker while another callback is running may terminate.

## Example

An owner can deactivate pending notification and then wait for callback and capture cleanup:

```cpp
if (registration.valid())
{
    auto quiesced = registration.reset();

    if (!quiesced)
    {
        // Inspect a callback failure or an unsafe-wait error.
    }
}
```

`reset()` can block. See [results and notifications](/docs/domains/concurrency/results-and-notifications/) for callback ordering and lifetime.

## Source code

- [ExecutionResource.hpp: public declaration and inline behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp: native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
