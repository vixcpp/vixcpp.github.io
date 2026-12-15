# vix::concurrency::WorkContext

Declared in `<vix/concurrency/ExecutionResource.hpp>`. Cancellation view passed to a running callable.

## Contract

Constructed by the resource, not by application code. The reference is valid only during the callable. Copying its token preserves observation state without owning the resource. A request does not force termination.

## Public interface

| Member | Declaration |
| --- | --- |
| [`cancellation_token`](#cancellation-token) | `CancellationToken cancellation_token() const noexcept;` |
| [`stop_requested`](#stop-requested) | `bool stop_requested() const noexcept;` |

## Member contracts

### Cancellation Token

`CancellationToken cancellation_token() const noexcept;`

Returns a shared Standard cancellation token for this work item. Its callbacks may run synchronously in the requesting thread.

### Stop Requested

`bool stop_requested() const noexcept;`

Reports whether cancellation was requested. The callable decides how to respond; it may still return success or failure.

## Example

See [the complete program](/docs/domains/concurrency/getting-started/) and [execution model](/docs/domains/concurrency/execution-model/) for locally executed examples and lifecycle rules.

## Source code

- [ExecutionResource.hpp — public declaration and inline behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp — native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
