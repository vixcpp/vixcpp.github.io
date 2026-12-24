# vix::concurrency::ReadySubscription

Declared in `<vix/concurrency/ExecutionResource.hpp>`. Result of an atomic ready check or registration attempt.

## Public declaration

```cpp
class ReadySubscription
{
public:
    ReadySubscription() noexcept = default;
    ReadySubscription(const ReadySubscription&) = delete;
    ReadySubscription& operator=(const ReadySubscription&) = delete;
    ReadySubscription(ReadySubscription&&) noexcept = default;
    ReadySubscription& operator=(ReadySubscription&&) noexcept = default;

    [[nodiscard]] bool already_ready() const noexcept;
    [[nodiscard]] Result<NotificationRegistration> take_registration();

private:
    // Readiness flag and optional registration omitted from this excerpt.
};
```

## Contract

Move-only. When already ready, the callback is skipped. An accepted registration must be extracted before this object is destroyed or RAII deactivates it. The callback may have run by the time the caller examines this object. Its implicitly generated destructor deactivates an unextracted registration through the owned registration object.

The object has no public synchronization for concurrent moves, destruction, and `take_registration()` on the same instance; the caller must serialize those accesses. `already_ready()` describes the observation at registration time, not the work item's current state.

## Public interface

| Member | Declaration |
| --- | --- |
| [`construction`](#construction) | Default and move construction; copying is deleted. |
| [`already_ready`](#already-ready) | `bool already_ready() const noexcept;` |
| [`take_registration`](#take-registration) | `Result<NotificationRegistration> take_registration();` |

## Member contracts

### Construction

The public declaration above lists each special member separately.

Default construction has no registration. Move transfers ownership; copying is disabled.

### Already Ready

`bool already_ready() const noexcept;`

True when work was terminal at registration time. False means registration was accepted, not that work is still unfinished now.

### Take Registration

`Result<NotificationRegistration> take_registration();`

Transfers the registration once. Returns [`invalid_notification_registration`](/docs/reference/concurrency/errors/invalid_notification_registration/) when already ready or previously consumed.

## Example

Given a successful `on_ready()` result, retain the registration only when the work was not already terminal:

```cpp
if (!subscription.already_ready())
{
    auto taken = subscription.take_registration();

    if (taken)
    {
        auto registration = taken.take();
        auto observed = registration.wait();
        // Inspect observed before discarding callback failure information.
    }
}
```

The callback can complete before `take_registration()` returns. See [results and notifications](/docs/domains/concurrency/results-and-notifications/) for the ownership sequence.

## Source code

- [ExecutionResource.hpp: public declaration and inline behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp: native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
