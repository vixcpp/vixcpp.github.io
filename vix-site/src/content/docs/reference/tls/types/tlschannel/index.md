# vix::tls::TlsChannel

**Header:** `<vix/tls/TlsChannel.hpp>` · **Namespace:** `vix::tls`

Move-only owner of one exclusive TCP transport and TLS session.

## Public declaration and members

```cpp
class TlsChannel;
```

| Member | Observable contract |
| --- | --- |
| [`static vix::Result<TlsChannel> create_client(vix::network::TcpConnection &&, const TlsClientConfig &);`](#create-client) | Claims an established TCP connection for the client role; does not handshake. |
| [`static vix::Result<TlsChannel> create_server(vix::network::TcpConnection &&, const TlsServerConfig &);`](#create-server) | Claims an established TCP connection for the server role; does not handshake. |
| [`TlsChannel(TlsChannel &&) noexcept = default;`](#move-constructor) | Transfers the public handle; started operations retain internal state. |
| [`TlsChannel(const TlsChannel &) = delete;`](#copy-constructor) | Copying is unavailable. |
| [`TlsChannel &operator=(TlsChannel &&) noexcept = default;`](#move-assignment) | Replaces the owned channel handle; synchronize with active callers. |
| [`TlsChannel &operator=(const TlsChannel &) = delete;`](#copy-assignment) | Copy assignment is unavailable. |
| [`~TlsChannel() = default;`](#destructor) | Releases the handle; destruction is not authenticated protocol shutdown. |
| [`vix::network::Operation<void> handshake(vix::network::OperationOptions = {});`](#handshake) | Lazy handshake; client success includes configured chain and identity verification. |
| [`vix::network::Operation<std::size_t> receive(std::span<std::byte>, vix::network::OperationOptions = {});`](#receive) | Borrows output to completion; returns actual plaintext count or peer_closed/truncation failure. |
| [`vix::network::Operation<void> send(std::span<const std::byte>, vix::network::OperationOptions = {});`](#send) | Borrows input to completion; success means TLS consumption and Network ciphertext acceptance. |
| [`vix::network::Operation<void> shutdown(vix::network::OperationOptions = {});`](#shutdown) | Lazy bidirectional close_notify exchange; terminal outcome retires the channel. |
| [`void close() noexcept;`](#close) | Abortive close request; not a graceful TLS alert exchange. |

### Create Client

```cpp
static vix::Result<TlsChannel> create_client(vix::network::TcpConnection &&, const TlsClientConfig &);
```

Claims an established TCP connection for the client role; does not handshake.

### Create Server

```cpp
static vix::Result<TlsChannel> create_server(vix::network::TcpConnection &&, const TlsServerConfig &);
```

Claims an established TCP connection for the server role; does not handshake.

### Move Constructor

```cpp
TlsChannel(TlsChannel &&) noexcept = default;
```

Transfers the public handle; started operations retain internal state.

### Copy Constructor

```cpp
TlsChannel(const TlsChannel &) = delete;
```

Copying is unavailable.

### Move Assignment

```cpp
TlsChannel &operator=(TlsChannel &&) noexcept = default;
```

Replaces the owned channel handle; synchronize with active callers.

### Copy Assignment

```cpp
TlsChannel &operator=(const TlsChannel &) = delete;
```

Copy assignment is unavailable.

### Destructor

```cpp
~TlsChannel() = default;
```

Releases the handle; destruction is not authenticated protocol shutdown.

### Handshake

```cpp
vix::network::Operation<void> handshake(vix::network::OperationOptions = {});
```

Lazy handshake; client success includes configured chain and identity verification.

### Receive

```cpp
vix::network::Operation<std::size_t> receive(std::span<std::byte>, vix::network::OperationOptions = {});
```

Borrows output to completion; returns actual plaintext count or peer_closed/truncation failure.

### Send

```cpp
vix::network::Operation<void> send(std::span<const std::byte>, vix::network::OperationOptions = {});
```

Borrows input to completion; success means TLS consumption and Network ciphertext acceptance.

### Shutdown

```cpp
vix::network::Operation<void> shutdown(vix::network::OperationOptions = {});
```

Lazy bidirectional close_notify exchange; terminal outcome retires the channel.

### Close

```cpp
void close() noexcept;
```

Abortive close request; not a graceful TLS alert exchange.

## Contract

The channel owns the claimed transport. A moved-from value supports destruction, assignment and close only. A started operation retains its internal state; borrowed spans remain valid through terminal completion. One logical read and one logical write may overlap, but same-direction operations conflict. Failed handshake after engine entry and interrupted send after protocol entry invalidate the channel.

## Example

See the complete [authenticated loopback example](/docs/domains/tls/getting-started/) and the [handshake and lifecycle chapter](/docs/domains/tls/handshake-and-lifecycle/).

## Source code

- [TlsChannel.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsChannel.hpp)
- [TLS implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsChannel.cpp)
- [Channel lifecycle implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/PrivateChannel.cpp)

## Related documentation

- [TLS concepts](/docs/domains/tls/handshake-and-lifecycle/)
- [TLS API reference](/docs/reference/tls/)
- [Network operations](/docs/reference/network/types/operation/)
- [Standard completion](/docs/reference/standard/types/completion/)

## Specifications and external references

- [OpenSSL 3.5 documentation](https://docs.openssl.org/3.5/) — underlying provider behavior.
