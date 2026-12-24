# vix::concurrency::errors::shutdown_from_notification_callback

Declared in `<vix/concurrency/ExecutionResource.hpp>`. `shutdown_from_notification_callback` is an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) in the `vix.concurrency` domain with numeric code `18`.

## Declaration

```cpp
inline constexpr auto shutdown_from_notification_callback = ErrorIdentity::define<"vix.concurrency">(18);
```

## Emission and handling

Shutdown cannot join its own notification execution or cleanup context.

**Observation:** `ExecutionResource::shutdown()` returns this error from a resource-owned readiness callback or its cleanup context.

**Response:** Let the callback return; have an external owner perform shutdown. Do not destroy the live resource inside the callback.

Messages may add human context, but the identity is the programmatic condition. This is a C++ runtime error identity, not a Toolchain diagnostic code.

## Example

A readiness callback must leave resource shutdown to an external owner:

```cpp
auto stopped = resource.shutdown();

if (!stopped && stopped.error().identity() ==
                    vix::concurrency::errors::shutdown_from_notification_callback)
{
    // Return from the callback; an external owner can shut down afterward.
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
