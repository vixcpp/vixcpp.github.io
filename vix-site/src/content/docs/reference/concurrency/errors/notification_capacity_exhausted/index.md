# vix::concurrency::errors::notification_capacity_exhausted

Declared in `<vix/concurrency/ExecutionResource.hpp>`. `notification_capacity_exhausted` is an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) in the `vix.concurrency` domain with numeric code `17`.

## Declaration

```cpp
inline constexpr auto notification_capacity_exhausted = ErrorIdentity::define<"vix.concurrency">(17);
```

## Emission and handling

Outstanding accepted notifications are bounded by the resource work capacity.

**Observation:** `WorkHandle::on_ready()` can reject a new notification when the resource’s bounded notification obligation capacity is full.

**Response:** Limit outstanding registrations, wait for previous callbacks to quiesce, or choose resource capacity appropriate to the workload.

Messages may add human context, but the identity is the programmatic condition. This is a C++ runtime error identity, not a Toolchain diagnostic code.

## Example

Treat a rejected notification as an admission failure:

```cpp
auto subscribed = handle.on_ready([] {});

if (!subscribed && subscribed.error().identity() ==
                       vix::concurrency::errors::notification_capacity_exhausted)
{
    // Limit outstanding notification obligations before trying again.
}
```

The work item may still complete; this failure concerns only the callback registration.

## Source code

- [ExecutionResource.hpp: public declaration and inline behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp: native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
