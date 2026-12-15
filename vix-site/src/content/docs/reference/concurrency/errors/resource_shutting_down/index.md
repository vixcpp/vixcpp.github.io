# vix::concurrency::errors::resource_shutting_down

Declared in `<vix/concurrency/ExecutionResource.hpp>`. `resource_shutting_down` is an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) in the `vix.concurrency` domain with numeric code `5`.

## Declaration

```cpp
inline constexpr auto resource_shutting_down = ErrorIdentity::define<"vix.concurrency">(5);
```

## Emission and handling

Returned when admission has been closed by shutdown(); accepted work can still be finishing.

**Observation:** `ExecutionResource::submit()` returns a failed result after shutdown has closed admission.

**Response:** Submit to a live resource owned by an external scope. A resource that has begun shutdown cannot be reopened.

Messages may add human context, but the identity is the programmatic condition. This is a C++ runtime error identity, not a Toolchain diagnostic code.

## Example

Once shutdown has closed admission, a new submission needs a different live resource:

```cpp
auto submitted = resource.submit([] { return 1; });

if (!submitted && submitted.error().identity() ==
                      vix::concurrency::errors::resource_shutting_down)
{
    // Do not retry on this resource.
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
