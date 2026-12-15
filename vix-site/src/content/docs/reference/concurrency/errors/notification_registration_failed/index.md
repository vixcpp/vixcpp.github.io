# vix::concurrency::errors::notification_registration_failed

Declared in `<vix/concurrency/ExecutionResource.hpp>`. `notification_registration_failed` is an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) in the `vix.concurrency` domain with numeric code `16`.

## Declaration

```cpp
inline constexpr auto notification_registration_failed = ErrorIdentity::define<"vix.concurrency">(16);
```

## Emission and handling

Callback construction can fail before the notification is registered.

**Observation:** In an exception-enabled build, `WorkHandle::on_ready()` can return this error when callback preparation throws before registration.

**Response:** Make the callback constructible and inspect any recoverable preparation failure. No callback was registered by this failed call.

Messages may add human context, but the identity is the programmatic condition. This is a C++ runtime error identity, not a Toolchain diagnostic code.

## Example

Check registration independently from the work item's eventual completion:

```cpp
auto subscribed = handle.on_ready([] {});

if (!subscribed && subscribed.error().identity() ==
                       vix::concurrency::errors::notification_registration_failed)
{
    // No callback was installed by this call.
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
