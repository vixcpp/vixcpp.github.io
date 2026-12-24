# vix::concurrency::errors::invalid_work_handle

Declared in `<vix/concurrency/ExecutionResource.hpp>`. `invalid_work_handle` is an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) in the `vix.concurrency` domain with numeric code `6`.

## Declaration

```cpp
inline constexpr auto invalid_work_handle = ErrorIdentity::define<"vix.concurrency">(6);
```

## Emission and handling

For example, a default-constructed or moved-from WorkHandle cannot wait for or consume a completion.

**Observation:** `WorkHandle::wait()`, completion retrieval or `on_ready()` can fail for an empty handle. `ExecutionResource::submit()` can report this identity on a moved-from resource.

**Response:** Check `valid()` before handle use and retain the created resource rather than submitting through a moved-from object.

Messages may add human context, but the identity is the programmatic condition. This is a C++ runtime error identity, not a Toolchain diagnostic code.

## Example

An empty handle cannot observe work:

```cpp
vix::concurrency::WorkHandle<int> handle;
auto waited = handle.wait();

if (!waited && waited.error().identity() ==
                   vix::concurrency::errors::invalid_work_handle)
{
    // Keep the handle returned by a successful submission.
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
