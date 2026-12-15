# vix::concurrency::errors::deadline_expired

Declared in `<vix/concurrency/ExecutionResource.hpp>`. `deadline_expired` is an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) in the `vix.concurrency` domain with numeric code `19`.

## Declaration

```cpp
inline constexpr auto deadline_expired = ErrorIdentity::define<"vix.concurrency">(19);
```

## Emission and handling

An already-expired admission is rejected without consuming the callable. Pending work may terminalize with this failure; running work receives only a cooperative cancellation request.

**Observation:** An already expired `submit(WorkOptions, ...)` returns this failed `Result` without admission. A pending item that expires publishes a failed `Completion<T>` with the same identity.

**Response:** Choose a future monotonic deadline if work is still useful. A running item receives a cancellation request instead; its eventual completion may still be successful.

Messages may add human context, but the identity is the programmatic condition. This is a C++ runtime error identity, not a Toolchain diagnostic code.

## Source code

- [ExecutionResource.hpp — public declaration and inline behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp — native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
