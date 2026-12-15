# vix::concurrency::WorkOptions

Declared in `<vix/concurrency/ExecutionResource.hpp>`. Optional constraint supplied with work.

## Contract

A null deadline imposes no time boundary. The deadline uses the process-local monotonic clock. It is checked at admission and monitored afterward; it does not forcibly interrupt running C++ code.

## Public interface

| Member | Declaration |
| --- | --- |
| [`deadline`](#deadline) | `std::optional<Deadline> deadline{};` |

## Member contracts

### Deadline

`std::optional<Deadline> deadline{};`

An absolute `vix::Deadline`; expired admission returns [`deadline_expired`](/docs/reference/concurrency/errors/deadline_expired/), pending expiry publishes a failure, and running expiry requests cancellation.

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
