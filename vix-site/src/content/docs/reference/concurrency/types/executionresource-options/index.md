# vix::concurrency::ExecutionResource::Options

Declared in `<vix/concurrency/ExecutionResource.hpp>`. Worker and admission configuration.

## Public declaration

```cpp
struct Options
{
    std::size_t max_concurrency{1};
    std::size_t max_pending{0};
};
```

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

```cpp
vix::concurrency::ExecutionResource::Options options;
options.max_concurrency = 2;
options.max_pending = 4;

auto resource = vix::concurrency::ExecutionResource::create(options);
```

Check `resource` before submitting work. The configured maximum is two running callables plus four additional accepted pending slots, subject to successful resource creation. See [capacity and shutdown](/docs/domains/concurrency/capacity-and-shutdown/).

## Source code

- [ExecutionResource.hpp: public declaration and inline behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp: native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
