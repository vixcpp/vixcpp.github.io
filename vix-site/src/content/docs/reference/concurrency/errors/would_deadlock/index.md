# vix::concurrency::errors::would_deadlock

Declared in `<vix/concurrency/ExecutionResource.hpp>`. `would_deadlock` is an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) in the `vix.concurrency` domain with numeric code `8`.

## Declaration

```cpp
inline constexpr auto would_deadlock = ErrorIdentity::define<"vix.concurrency">(8);
```

## Emission and handling

Waiting on unfinished work from a worker of the same resource or from a cancellation callback is rejected. Notification self-wait and self-reset also return this identity.

**Observation:** A blocking `WorkHandle::wait()` on unfinished work from the same resource worker or a Standard cancellation callback returns this error. Notification self-wait and self-reset can return it too.

**Response:** Move waiting to an external owner, or arrange work through notifications and return from the current callback. A failed self-reset retains the registration for later collection.

Messages may add human context, but the identity is the programmatic condition. This is a C++ runtime error identity, not a Toolchain diagnostic code.

## Example

If a wait cannot safely block in the current context, retain the handle for an external observer:

```cpp
auto waited = handle.wait();

if (!waited && waited.error().identity() ==
                   vix::concurrency::errors::would_deadlock)
{
    // Return from this worker or callback; wait from an external owner.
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
