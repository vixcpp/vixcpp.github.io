# Network API Reference

The stable Network Domain is focused on **TCP**, not HTTP or TLS. Its public headers include `<vix/network/Address.hpp>`, `<vix/network/Operation.hpp>`, `<vix/network/Provider.hpp>`, `<vix/network/TcpConnection.hpp>` and `<vix/network/TcpListener.hpp>`. The important lifecycle is provider creation, endpoint construction, listener or connection creation, terminal operation observation and explicit shutdown. The [Network chapter](/docs/domains/network) explains partial transfers, framing, borrowing and cooperative progress.

## Addressing and providers

```cpp title="Public Network entry points — signature guide"
Address::parse(std::string_view) -> Result<Address>
Endpoint::create(Address, std::uint32_t) -> Result<Endpoint>
Provider::create() -> Result<Provider>
Provider::create_cooperative() -> Result<Provider>
Provider::poll() -> Result<std::size_t>
Provider::connect(const Endpoint&, OperationOptions) -> Operation<TcpConnection>
Provider::listen(const Endpoint&, ListenOptions) -> Result<TcpListener>
Provider::shutdown() -> Result<void>
run(Provider&, Operation<T>&&) -> Result<Completion<T>>
```

`poll()` is intended for cooperative progress, not recursive invocation on arbitrary provider threads. The outer `Result` from `run()` reflects runner admission/observation; the inner `Completion` represents the operation's terminal state. Endpoint creation checks the port rather than silently truncating it, and address parsing does not verify that a particular interface is configured or permitted by the host.

## TCP resources and operations

`TcpListener::accept(OperationOptions)` returns `Operation<TcpConnection>`, and `close()` explicitly releases the listener. `TcpConnection::receive(span<byte>, OperationOptions)` returns `Operation<size_t>`; `send(span<const byte>, OperationOptions)` returns `Operation<void>`. `shutdown_write()` performs a directional shutdown, and `close()` releases connection resources. These operations borrow buffers through spans: storage must remain alive throughout the outstanding operation, and a receive count must be handled precisely; successful send completion covers the whole supplied span, but failure or cancellation can follow transmission of a prefix.

## Cancellation and operation completion

`OperationOptions` contains `CancellationToken cancellation` and `std::optional<Deadline> deadline`. A network operation is move-only and can be awaited as an rvalue or observed through the supported `run` bridge. A returned `Completion<T>` has the `Success`, `Failure` and `Cancelled` statuses of Vix Standard; it is not sufficient to examine a cancellation token and assume the completed transfer sent no bytes. The specific operation and provider must settle completion exactly once despite concurrent shutdown or deadline observation.

## Published error identities

Some initial Network identities (`invalid_address`, `invalid_port`) are declared in `Address.hpp`, while the following are defined in `vix/network/Errors.hpp`. Names are in the `vix::network` namespace for this admitted header set.

| Identity | Code |
| --- | ---: |
| `invalid_address` | 1 |
| `invalid_port` | 2 |
| `resource_exhausted` | 17 |
| `io_failure` | 18 |
| `close_failed` | 19 |
| `provider_in_use` | 20 |
| `timed_out` | 21 |
| `provider_stopped` | 22 |
| `permission_denied` | 23 |
| `address_unavailable` | 24 |
| `unsupported` | 25 |
| `connection_refused` | 26 |
| `connection_reset` | 27 |
| `connection_aborted` | 28 |
| `network_unreachable` | 29 |
| `host_unreachable` | 30 |
| `peer_closed` | 31 |
| `operation_in_progress` | 32 |
| `write_shutdown` | 33 |
| `address_in_use` | 34 |
| `transport_owned` | 35 |


## Platform support

Native providers use the applicable system socket integration. WASI Preview 2 uses cooperative progress and host-granted network capabilities, not unrestricted browser sockets. This Domain's public surface does not imply bundled HTTP, TLS, DNS or WebSocket protocol APIs. See [Portability](/docs/portability) and [Execution](/docs/standard/execution).
