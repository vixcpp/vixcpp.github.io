# vix::concurrency::errors::shutdown_from_cancellation_callback

Declared in `<vix/concurrency/ExecutionResource.hpp>`. `shutdown_from_cancellation_callback` is an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) in the `vix.concurrency` domain with numeric code `10`.

## Declaration

```cpp
inline constexpr auto shutdown_from_cancellation_callback = ErrorIdentity::define<"vix.concurrency">(10);
```

## Emission and handling

Synchronous cancellation callback execution cannot reenter shutdown safely.

**Observation:** `ExecutionResource::shutdown()` returns this error from a synchronous Standard cancellation callback.

**Response:** Keep the callback short and request shutdown from an external owner after the callback returns.

Messages may add human context, but the identity is the programmatic condition. This is a C++ runtime error identity, not a Toolchain diagnostic code.

## Example

A caller of `shutdown()` can distinguish this unsafe invocation context:

```cpp
auto stopped = resource.shutdown();

if (!stopped && stopped.error().identity() ==
                    vix::concurrency::errors::shutdown_from_cancellation_callback)
{
    // Arrange for an external owner to call shutdown after this callback ends.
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
