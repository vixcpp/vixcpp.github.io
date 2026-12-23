# API reference

The [Network symbol reference](/docs/reference/network/) covers the public value and resource types, their operations, the `run()` template, the address-family enumeration, and all 21 `vix.network` error identities. `Endpoint.hpp` is an include alias for declarations in `Address.hpp`; internal engine, reactor and transport lease types are not public extension points.

| Contract | Public entry points |
| --- | --- |
| Numeric endpoint values | [`Address`](/docs/reference/network/types/address/), [`Endpoint`](/docs/reference/network/types/endpoint/), [`AddressFamily`](/docs/reference/network/enums/addressfamily/) |
| Progress and operation ownership | [`Provider`](/docs/reference/network/types/provider/), [`Operation<T>`](/docs/reference/network/types/operation/), [`OperationOptions`](/docs/reference/network/types/operationoptions/), [`run()`](/docs/reference/network/functions/run/) |
| TCP resources | [`TcpListener`](/docs/reference/network/types/tcplistener/), [`ListenOptions`](/docs/reference/network/types/listenoptions/), [`TcpConnection`](/docs/reference/network/types/tcpconnection/) |
| Failures | [Network error identities](/docs/reference/network/errors/) |

The reference is pinned to source revision `aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0`. The complete examples were compiled and run using the installed CLI revision shown in the [overview](/docs/domains/network/).

## Source code

- [Public provider and operation declarations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Provider.hpp): launch, progression and synchronous runner.
- [TCP connection declarations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/TcpConnection.hpp): stream transfer and closure.
- [Network implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Network.cpp): connection, listener and operation behavior.
- [Engine implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Engine.cpp): readiness, deadlines, continuations and shutdown.

## Related documentation

- [Network overview](/docs/domains/network/)
- [Network API reference](/docs/reference/network/)
- [Vix Standard](/docs/standard/)
- [Concurrency Domain](/docs/domains/concurrency/)
- [Platform support](/docs/domains/network/platform-support/)
- [Diagnostics](/docs/diagnostics/)
