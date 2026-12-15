# vix::concurrency::ExecutionResource::Options

Declared in `<vix/concurrency/ExecutionResource.hpp>`. Worker and admission configuration.

## Contract

Value type. Total accepted work capacity is the checked sum. `max_concurrency` must be positive; overflow and unsupported sizes return [`invalid_configuration`](/docs/reference/concurrency/errors/invalid_configuration/) from `create()`.

## Public interface

| Member | Declaration |
| --- | --- |
| [`max_concurrency`](#max-concurrency) | `std::size_t max_concurrency{1};` |
| [`max_pending`](#max-pending) | `std::size_t max_pending{0};` |

## Member contracts

### Max Concurrency

`std::size_t max_concurrency{1};`

Number of native work workers. Does not count the private deadline observer.

### Max Pending

`std::size_t max_pending{0};`

Additional accepted work slots beyond the worker count. This does not guarantee the slots are already queued at every instant.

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
