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

## Example

An expired deadline can reject admission before a work handle exists:

```cpp
vix::concurrency::WorkOptions options{
    vix::Deadline::after(vix::Duration::zero())
};
auto submitted = resource.submit(options, [] { return 1; });

if (!submitted && submitted.error().identity() ==
                      vix::concurrency::errors::deadline_expired)
{
    // No work was admitted by this call.
}
```

Work accepted before its deadline can instead publish this identity inside its completion.

## Source code

- [ExecutionResource.hpp: public declaration and inline behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp: native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
