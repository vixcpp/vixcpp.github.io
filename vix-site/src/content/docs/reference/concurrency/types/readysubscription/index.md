# vix::concurrency::ReadySubscription

Declared in `<vix/concurrency/ExecutionResource.hpp>`. Result of an atomic ready check or registration attempt.

## Contract

Move-only. When already ready, the callback is skipped. An accepted registration must be extracted before this object is destroyed or RAII deactivates it. The callback may have run by the time the caller examines this object. Its implicitly generated destructor deactivates an unextracted registration through the owned registration object.

## Public interface

| Member | Declaration |
| --- | --- |
| [`construction`](#construction) | `ReadySubscription() noexcept; ReadySubscription(const ReadySubscription&) = delete; ReadySubscription(ReadySubscription&&) noexcept = default; ReadySubscription& operator=(const ReadySubscription&) = delete; ReadySubscription& operator=(ReadySubscription&&) noexcept = default;` |
| [`already_ready`](#already-ready) | `bool already_ready() const noexcept;` |
| [`take_registration`](#take-registration) | `Result<NotificationRegistration> take_registration();` |

## Member contracts

### Construction

`ReadySubscription() noexcept; ReadySubscription(const ReadySubscription&) = delete; ReadySubscription(ReadySubscription&&) noexcept = default; ReadySubscription& operator=(const ReadySubscription&) = delete; ReadySubscription& operator=(ReadySubscription&&) noexcept = default;`

Default construction has no registration. Move transfers ownership; copying is disabled.

### Already Ready

`bool already_ready() const noexcept;`

True when work was terminal at registration time. False means registration was accepted, not that work is still unfinished now.

### Take Registration

`Result<NotificationRegistration> take_registration();`

Transfers the registration once. Returns [`invalid_notification_registration`](/docs/reference/concurrency/errors/invalid_notification_registration/) when already ready or previously consumed.

## Example

See [the complete program](/docs/domains/concurrency/getting-started/) and [execution model](/docs/domains/concurrency/execution-model/) for locally executed examples and lifecycle rules.

## Source code

- [ExecutionResource.hpp — public declaration and inline behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp — native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
