# vix::concurrency::errors::worker_exception

Declared in `<vix/concurrency/ExecutionResource.hpp>`. `worker_exception` is an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) in the `vix.concurrency` domain with numeric code `11`.

## Declaration

```cpp
inline constexpr auto worker_exception = ErrorIdentity::define<"vix.concurrency">(11);
```

## Emission and handling

In exception-enabled builds, catchable exceptions escaping a worker callable become a failed Completion<T>; this is distinct from notification callback failures.

**Observation:** An exception escaping an accepted callable becomes a failed `Completion<T>` in an exception-enabled build. The original `submit()` result can still have been successful.

**Response:** Inspect the completion error, repair the callable, or catch and translate expected exceptions inside it. This identity does not describe notification callback failures.

Messages may add human context, but the identity is the programmatic condition. This is a C++ runtime error identity, not a Toolchain diagnostic code.

## Example

Check the accepted work's terminal outcome after taking its completion:

```cpp
auto taken = handle.take_completion();

if (taken && taken.value().status() == vix::CompletionStatus::Failure &&
    taken.value().error().identity() == vix::concurrency::errors::worker_exception)
{
    // The callable threw in an exception-enabled build.
}
```

A failed `submit()` would instead be observed through its admission `Result`.

## Source code

- [ExecutionResource.hpp: public declaration and inline behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp: native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
