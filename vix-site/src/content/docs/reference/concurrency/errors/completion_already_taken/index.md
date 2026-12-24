# vix::concurrency::errors::completion_already_taken

Declared in `<vix/concurrency/ExecutionResource.hpp>`. `completion_already_taken` is an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) in the `vix.concurrency` domain with numeric code `7`.

## Declaration

```cpp
inline constexpr auto completion_already_taken = ErrorIdentity::define<"vix.concurrency">(7);
```

## Emission and handling

Completion<T> is one-shot across all copies of the same WorkHandle<T>.

**Observation:** `try_take_completion()` or `take_completion()` returns a failed result when another handle copy already consumed the one terminal completion.

**Response:** Arrange a single consumer for the completion. Other copies may still observe readiness but cannot take the result again.

Messages may add human context, but the identity is the programmatic condition. This is a C++ runtime error identity, not a Toolchain diagnostic code.

## Example

Copies of a handle share one completion. A second consumer can identify the failed take:

```cpp
auto completion = handle.take_completion();

if (!completion && completion.error().identity() ==
                       vix::concurrency::errors::completion_already_taken)
{
    // Another owner already consumed this work item's completion.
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
