# vix::concurrency::errors::notification_already_registered

Declared in `<vix/concurrency/ExecutionResource.hpp>`. `notification_already_registered` is an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) in the `vix.concurrency` domain with numeric code `14`.

## Declaration

```cpp
inline constexpr auto notification_already_registered = ErrorIdentity::define<"vix.concurrency">(14);
```

## Emission and handling

Only one callback may be registered for a work item, including across copies of the same WorkHandle; removing it does not reopen the slot.

**Observation:** `WorkHandle::on_ready()` returns this error after the work item’s one callback slot has been claimed, including by another handle copy.

**Response:** Register once before the work becomes terminal. Deactivating a registration does not reopen its slot.

Messages may add human context, but the identity is the programmatic condition. This is a C++ runtime error identity, not a Toolchain diagnostic code.

## Example

The callback slot is shared by copies of a work handle:

```cpp
auto subscribed = handle.on_ready([] {});

if (!subscribed && subscribed.error().identity() ==
                       vix::concurrency::errors::notification_already_registered)
{
    // Keep the first registration owner instead of registering again.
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
