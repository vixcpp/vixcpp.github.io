# vix::concurrency::errors::invalid_notification_registration

Declared in `<vix/concurrency/ExecutionResource.hpp>`. `invalid_notification_registration` is an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) in the `vix.concurrency` domain with numeric code `15`.

## Declaration

```cpp
inline constexpr auto invalid_notification_registration = ErrorIdentity::define<"vix.concurrency">(15);
```

## Emission and handling

For example, take_registration() fails when the work was already ready or the registration has already been taken.

**Observation:** `ReadySubscription::take_registration()` returns this error if no registration exists or it was taken already. `NotificationRegistration::wait()` or `reset()` can report it for an empty registration.

**Response:** Check `already_ready()` before taking a registration, transfer it once, and retain a valid owner until callback quiescence.

Messages may add human context, but the identity is the programmatic condition. This is a C++ runtime error identity, not a Toolchain diagnostic code.

## Example

An empty registration has no callback to wait for:

```cpp
vix::concurrency::NotificationRegistration registration;
auto waited = registration.wait();

if (!waited && waited.error().identity() ==
                   vix::concurrency::errors::invalid_notification_registration)
{
    // Retain a registration obtained from ReadySubscription instead.
}
```

## Source code

- [ExecutionResource.hpp: public declaration and inline behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp: native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
