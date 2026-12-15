# vix::concurrency::errors::execution_unavailable

Declared in `<vix/concurrency/ExecutionResource.hpp>`. `execution_unavailable` is an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) in the `vix.concurrency` domain with numeric code `2`.

## Declaration

```cpp
inline constexpr auto execution_unavailable = ErrorIdentity::define<"vix.concurrency">(2);
```

## Emission and handling

Creation is unsupported on platforms such as WASI Preview 2, where no native execution workers are provided.

**Observation:** `ExecutionResource::create()` returns a failed `Result` on a platform with no native worker provider, including WASI Preview 2.

**Response:** Select a supported native target or use a different execution model on that platform. No worker resource is created.

Messages may add human context, but the identity is the programmatic condition. This is a C++ runtime error identity, not a Toolchain diagnostic code.

## Example

An application can choose another execution path when native workers are unavailable:

```cpp
auto created = vix::concurrency::ExecutionResource::create();

if (!created && created.error().identity() ==
                    vix::concurrency::errors::execution_unavailable)
{
    // Use a supported execution model for this platform.
}
```

## Source code

- [ExecutionResource.hpp: public declaration and inline behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResourceWasi.cpp: unsupported WASI execution provider](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResourceWasi.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
