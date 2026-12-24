# vix::concurrency::errors::notification_exception

Declared in `<vix/concurrency/ExecutionResource.hpp>`. `notification_exception` is an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) in the `vix.concurrency` domain with numeric code `13`.

## Declaration

```cpp
inline constexpr auto notification_exception = ErrorIdentity::define<"vix.concurrency">(13);
```

## Emission and handling

The notification registration reports this independently of the already-published work Completion<T>.

**Observation:** In an exception-enabled build, a catchable exception escaping an `on_ready()` callback is reported by `NotificationRegistration::wait()` or `reset()`. The work completion is unchanged.

**Response:** Handle expected exceptions in the callback and observe the registration result. Do not infer callback success from work readiness.

Messages may add human context, but the identity is the programmatic condition. This is a C++ runtime error identity, not a Toolchain diagnostic code.

## Example

Observe the callback result through its registration, independently of the work completion:

```cpp
auto notified = registration.wait();

if (!notified && notified.error().identity() ==
                     vix::concurrency::errors::notification_exception)
{
    // The callback threw; the work completion has its own outcome.
}
```

## Source code

- [ExecutionResource.hpp: public declaration and inline behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp: native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
