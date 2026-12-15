# vix::network::ListenOptions

**Header:** `<vix/network/TcpListener.hpp>` · **Namespace:** `vix::network`

Aggregate listener configuration with one public requested backlog field.

## Public declaration and members

```cpp
struct ListenOptions;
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

[The loopback exchange](/docs/domains/network/getting-started/) uses the default `ListenOptions` backlog when binding a listener.

## Source code

- [TcpListener.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/TcpListener.hpp)
- [Network.cpp — public operation implementations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [Engine.cpp — operation progression and shutdown](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/connections-and-listeners/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
