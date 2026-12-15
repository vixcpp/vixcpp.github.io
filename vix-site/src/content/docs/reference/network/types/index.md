# Network types

- [`vix::network::Address`](/docs/reference/network/types/address/) — Numeric IPv4 or IPv6 address value. Parsing does not resolve names, open a socket or contact a peer.
- [`vix::network::Endpoint`](/docs/reference/network/types/endpoint/) — Value combining an Address and a 16-bit TCP port; construction performs no network I/O.
- [`vix::network::OperationOptions`](/docs/reference/network/types/operationoptions/) — Aggregate options applied to one asynchronous operation when it starts.
- [`vix::network::Operation<T>`](/docs/reference/network/types/operation/) — Move-only, single-consumer lazy asynchronous operation template. T is the successful completion value; void is supported.
- [`vix::network::Operation<T>::Awaiter`](/docs/reference/network/types/operation-awaiter/) — Public nested Operation<T>::Awaiter type used by the coroutine protocol. Application code normally uses co_await instead of constructing it.
- [`vix::network::Provider`](/docs/reference/network/types/provider/) — Owning Network engine handle. Background and cooperative modes have different progress and thread requirements.
- [`vix::network::ListenOptions`](/docs/reference/network/types/listenoptions/) — Aggregate listener configuration with one public requested backlog field.
- [`vix::network::TcpListener`](/docs/reference/network/types/tcplistener/) — Move-only owner of one bound TCP listener; accepted connections have independent ownership.
- [`vix::network::TcpConnection`](/docs/reference/network/types/tcpconnection/) — Move-only owner of one TCP byte-stream connection. One receive and one send can be active concurrently.

## Source code

- [Provider.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp)
- [Network.cpp — public operation implementations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [Engine.cpp — operation progression and shutdown](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/api-reference/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
