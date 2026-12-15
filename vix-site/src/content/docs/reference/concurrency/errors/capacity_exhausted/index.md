# vix::concurrency::errors::capacity_exhausted

Declared in `<vix/concurrency/ExecutionResource.hpp>`. `capacity_exhausted` is an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) in the `vix.concurrency` domain with numeric code `4`.

## Declaration

```cpp
inline constexpr auto capacity_exhausted = ErrorIdentity::define<"vix.concurrency">(4);
```

## Emission and handling

Total accepted work is bounded by max_concurrency + max_pending; capacity can remain occupied briefly until a completed entry is retired.

**Observation:** `ExecutionResource::submit()` returns a failed `Result<WorkHandle<T>>` when no admission slot is available.

**Response:** Keep producer demand within the configured capacity or retry under an application policy after work retires. `ready()` can become true before a slot is fully retired.

Messages may add human context, but the identity is the programmatic condition. This is a C++ runtime error identity, not a Toolchain diagnostic code.

## Example

After a failed submission, distinguish temporary admission pressure from other failures:

```cpp
auto submitted = resource.submit([] { return 1; });

if (!submitted && submitted.error().identity() ==
                      vix::concurrency::errors::capacity_exhausted)
{
    // Reduce the producer's outstanding work or retry after a slot retires.
}
```

Retry policy belongs to the application; readiness of another handle does not itself reserve a slot.

## Source code

- [ExecutionResource.hpp: public declaration and inline behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp: native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
