# vix::network::OperationOptions

**Header:** `<vix/network/Operation.hpp>` · **Namespace:** `vix::network`

Aggregate options applied to one asynchronous operation when it starts.

## Public declaration and members

```cpp
struct OperationOptions
{
    vix::CancellationToken cancellation{};
    std::optional<vix::Deadline> deadline{};
};
```

| Member | Observable contract |
| --- | --- |
| [`vix::CancellationToken cancellation{}`](#cancellation) | Default token has no cancellation request. A request can produce a Cancelled completion after provider progress. |
| [`std::optional<vix::Deadline> deadline{}`](#deadline) | Absent by default. Expiration can produce Failure with timed_out; it is not a connection lifetime limit. |

### Cancellation

```cpp
vix::CancellationToken cancellation{};
```

Default token has no cancellation request. A request can produce a Cancelled completion after provider progress.

### Deadline

```cpp
std::optional<vix::Deadline> deadline{};
```

Absent by default. Expiration can produce Failure with timed_out; it is not a connection lifetime limit.

## Scope

These options apply to an individual started connect, accept, receive or send. They do not close the resource or undo bytes already accepted. A cooperative provider must progress for requests and deadlines to become observable. Native completion, cancellation and deadline can race; no outcome order can be inferred from wall-clock timing alone.


## Example

The source must remain alive if the application intends to request cancellation later:

```cpp
vix::CancellationSource source;

vix::network::OperationOptions options;
options.cancellation = source.token();
options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
```

Pass `options` to a connect, accept, send, or receive operation. The deadline constrains that operation, not the connection's lifetime. See [deadline and cancellation](/docs/domains/network/cancellation-and-deadlines/).

## Source code

- [Operation.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Operation.hpp#L172)
- [Network.cpp: public operation implementations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Network.cpp)
- [Engine.cpp: operation progression and shutdown](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/cancellation-and-deadlines/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
