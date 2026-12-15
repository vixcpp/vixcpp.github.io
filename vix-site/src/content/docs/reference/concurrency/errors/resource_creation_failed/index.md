# vix::concurrency::errors::resource_creation_failed

Declared in `<vix/concurrency/ExecutionResource.hpp>`. `resource_creation_failed` is an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) in the `vix.concurrency` domain with numeric code `3`.

## Declaration

```cpp
inline constexpr auto resource_creation_failed = ErrorIdentity::define<"vix.concurrency">(3);
```

## Emission and handling

For example, native worker creation or a recoverable callable preparation failure may prevent creation or admission.

**Observation:** `ExecutionResource::create()` can fail during native worker creation. `submit()` can fail while preparing its callable or state.

**Response:** Inspect the accompanying error message and system resource availability. A rejected submission has not run; keep any borrowed inputs alive only for work that was actually accepted.

Messages may add human context, but the identity is the programmatic condition. This is a C++ runtime error identity, not a Toolchain diagnostic code.

## Source code

- [ExecutionResource.hpp — public declaration and inline behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp — native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
