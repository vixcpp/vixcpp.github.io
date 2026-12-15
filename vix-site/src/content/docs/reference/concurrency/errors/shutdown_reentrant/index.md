# vix::concurrency::errors::shutdown_reentrant

Declared in `<vix/concurrency/ExecutionResource.hpp>`. `shutdown_reentrant` is an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) in the `vix.concurrency` domain with numeric code `12`.

## Declaration

```cpp
inline constexpr auto shutdown_reentrant = ErrorIdentity::define<"vix.concurrency">(12);
```

## Emission and handling

The resource rejects recursive shutdown on the same shutdown thread.

**Observation:** A recursive `ExecutionResource::shutdown()` on the current shutdown owner thread returns this error.

**Response:** Avoid invoking shutdown from code run during the same shutdown sequence. Wait from a separate external owner if another thread is already shutting down.

Messages may add human context, but the identity is the programmatic condition. This is a C++ runtime error identity, not a Toolchain diagnostic code.

## Example

Recursive shutdown on the shutdown owner thread is rejected:

```cpp
auto stopped = resource.shutdown();

if (!stopped && stopped.error().identity() ==
                    vix::concurrency::errors::shutdown_reentrant)
{
    // Let the outer shutdown call finish; do not call it recursively.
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
