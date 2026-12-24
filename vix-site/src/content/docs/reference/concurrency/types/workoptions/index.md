# vix::concurrency::WorkOptions

Declared in `<vix/concurrency/ExecutionResource.hpp>`. Optional constraint supplied with work.

## Public declaration

```cpp
struct WorkOptions
{
    std::optional<Deadline> deadline{};
};
```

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

```cpp
vix::concurrency::WorkOptions options;
options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
```

Pass `options` to `ExecutionResource::submit()` before the callable. Expiration does not stop a running callable unless it cooperates with cancellation. See the [execution model](/docs/domains/concurrency/execution-model/).

## Source code

- [ExecutionResource.hpp: public declaration and inline behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp: native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
