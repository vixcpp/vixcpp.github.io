# vix::concurrency::errors::shutdown_from_worker

Declared in `<vix/concurrency/ExecutionResource.hpp>`. `shutdown_from_worker` is an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) in the `vix.concurrency` domain with numeric code `9`.

## Declaration

```cpp
inline constexpr auto shutdown_from_worker = ErrorIdentity::define<"vix.concurrency">(9);
```

## Emission and handling

Joining the resource from one of its own workers is not permitted.

**Observation:** `ExecutionResource::shutdown()` returns this error when a worker tries to join its own resource.

**Response:** Have an external owner request and check shutdown after the worker returns. Do not destroy the live resource on that worker.

Messages may add human context, but the identity is the programmatic condition. This is a C++ runtime error identity, not a Toolchain diagnostic code.

## Example

A resource worker cannot join its own worker set:

```cpp
auto stopped = resource.shutdown();

if (!stopped && stopped.error().identity() ==
                    vix::concurrency::errors::shutdown_from_worker)
{
    // Keep the resource alive until an external owner performs shutdown.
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
