# vix::network::ListenOptions

**Header:** `<vix/network/TcpListener.hpp>` · **Namespace:** `vix::network`

Aggregate listener configuration with one public requested backlog field.

## Public declaration and members

```cpp
struct ListenOptions
{
    std::uint32_t backlog{128};
};
```

| Member | Observable contract |
| --- | --- |
| [`std::uint32_t backlog{128}`](#backlog) | Requested pending-connection queue size. Zero is rejected; OS may cap an accepted value. |

### Backlog

```cpp
std::uint32_t backlog{128};
```

Requested pending-connection queue size. Zero is rejected; OS may cap an accepted value.

## Scope

Backlog configures the request passed when a listener is created. It is not an application admission limit or a promise that exactly that many peers can queue. Listener creation checks zero and native range, then the OS determines effective queue behavior.


## Example

To request a smaller pending-connection queue:

```cpp
vix::network::ListenOptions options;
options.backlog = 32;
```

Pass `options` to [`Provider::listen()`](/docs/reference/network/types/provider/#listen). The operating system determines the effective queue behavior; see [connections and listeners](/docs/domains/network/connections-and-listeners/).

## Source code

- [TcpListener.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/TcpListener.hpp#L82)
- [Network.cpp: public operation implementations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Network.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/connections-and-listeners/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
