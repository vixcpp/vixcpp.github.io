# vix::tls::TlsChannel

**Header:** `<vix/tls/TlsChannel.hpp>` · **Namespace:** `vix::tls`

Move-only owner of one exclusive Network TCP transport and its TLS session. Channel creation establishes ownership but performs no handshake. The client handshake must succeed before application data can be treated as authenticated.

## Public interface and members

The public declarations are shown below. Internal session state is omitted.

```cpp
class TlsChannel final
{
public:
    static vix::Result<TlsChannel> create_client(
        vix::network::TcpConnection &&, const TlsClientConfig &);
    static vix::Result<TlsChannel> create_server(
        vix::network::TcpConnection &&, const TlsServerConfig &);

    TlsChannel(TlsChannel &&) noexcept = default;
    TlsChannel(const TlsChannel &) = delete;
    TlsChannel &operator=(TlsChannel &&) noexcept = default;
    TlsChannel &operator=(const TlsChannel &) = delete;
    ~TlsChannel() = default;

    vix::network::Operation<void> handshake(vix::network::OperationOptions = {});
    vix::network::Operation<std::size_t> receive(
        std::span<std::byte>, vix::network::OperationOptions = {});
    vix::network::Operation<void> send(
        std::span<const std::byte>, vix::network::OperationOptions = {});
    vix::network::Operation<void> shutdown(vix::network::OperationOptions = {});
    void close() noexcept;

private:
    // Session state is private.
};
```

| Member | Observable contract |
| --- | --- |
| [`static vix::Result<TlsChannel> create_client(vix::network::TcpConnection &&, const TlsClientConfig &);`](#create-client) | Transfers an established TCP connection into a client channel using a valid `TlsClientConfig`. It returns a `Result<TlsChannel>`; failure leaves no channel. Creation does not authenticate the peer. |
| [`static vix::Result<TlsChannel> create_server(vix::network::TcpConnection &&, const TlsServerConfig &);`](#create-server) | Transfers an established TCP connection into a server channel using a valid `TlsServerConfig`. It returns a `Result<TlsChannel>`; failure leaves no channel. Creation does not perform the server handshake. |
| [`TlsChannel(TlsChannel &&) noexcept = default;`](#move-constructor) | Transfers the public handle. Started operations retain their internal state. The moved-from value permits destruction, assignment, and `close()` only. |
| [`TlsChannel(const TlsChannel &) = delete;`](#copy-constructor) | Copying is unavailable. |
| [`TlsChannel &operator=(TlsChannel &&) noexcept = default;`](#move-assignment) | Replaces the owned channel handle. Synchronize assignment with all accesses to that same handle; outstanding operations on the old channel retain their state. |
| [`TlsChannel &operator=(const TlsChannel &) = delete;`](#copy-assignment) | Copy assignment is unavailable. |
| [`~TlsChannel() = default;`](#destructor) | Releases the handle. Destruction does not perform an authenticated `close_notify` exchange, and outstanding started operations may retain the internal state until completion. |
| [`vix::network::Operation<void> handshake(vix::network::OperationOptions = {});`](#handshake) | Returns a lazy `Operation<void>`. The operation begins when driven by the Network execution model. A successful client handshake includes provider certificate-chain validation and the configured DNS or IP identity check; a successful server handshake does not authenticate a client. |
| [`vix::network::Operation<std::size_t> receive(std::span<std::byte>, vix::network::OperationOptions = {});`](#receive) | Returns a lazy `Operation<std::size_t>` and borrows the writable output span until terminal completion. Success reports the actual plaintext byte count, which may be less than the span size. An empty span succeeds with zero without reading. A peer `close_notify` is reported as `peer_closed`; unannounced transport closure is `peer_truncated`. |
| [`vix::network::Operation<void> send(std::span<const std::byte>, vix::network::OperationOptions = {});`](#send) | Returns a lazy `Operation<void>` and borrows the input span until terminal completion. An empty span succeeds without transfer. The current implementation rejects an input span larger than 32 KiB with `resource_limit`. Success means TLS consumed the supplied plaintext and Network accepted the emitted ciphertext, not that the peer application consumed it. Failure or cancellation after protocol entry may invalidate the channel, and the API does not report a partial plaintext count. |
| [`vix::network::Operation<void> shutdown(vix::network::OperationOptions = {});`](#shutdown) | Returns a lazy `Operation<void>` for bidirectional TLS `close_notify` exchange. Success requires both local notification transmission and peer notification observation. Success, failure, or cancellation retires this channel; an interrupted shutdown does not establish authenticated closure. |
| [`void close() noexcept;`](#close) | Requests an abortive close, cancels active operations, and invalidates the channel. It does not exchange TLS `close_notify`. Started operations remain retained until their Network children reach terminal completion. |

### Create Client

```cpp
static vix::Result<TlsChannel> create_client(vix::network::TcpConnection &&, const TlsClientConfig &);
```

Transfers an established TCP connection into a client channel using a valid `TlsClientConfig`. It returns a `Result<TlsChannel>`; failure leaves no channel. Creation does not authenticate the peer.

### Create Server

```cpp
static vix::Result<TlsChannel> create_server(vix::network::TcpConnection &&, const TlsServerConfig &);
```

Transfers an established TCP connection into a server channel using a valid `TlsServerConfig`. It returns a `Result<TlsChannel>`; failure leaves no channel. Creation does not perform the server handshake.

### Move Constructor

```cpp
TlsChannel(TlsChannel &&) noexcept = default;
```

Transfers the public handle. Started operations retain their internal state. The moved-from value permits destruction, assignment, and `close()` only.

### Copy Constructor

```cpp
TlsChannel(const TlsChannel &) = delete;
```

Copying is unavailable.

### Move Assignment

```cpp
TlsChannel &operator=(TlsChannel &&) noexcept = default;
```

Replaces the owned channel handle. Synchronize assignment with all accesses to that same handle; outstanding operations on the old channel retain their state.

### Copy Assignment

```cpp
TlsChannel &operator=(const TlsChannel &) = delete;
```

Copy assignment is unavailable.

### Destructor

```cpp
~TlsChannel() = default;
```

Releases the handle. Destruction does not perform an authenticated `close_notify` exchange, and outstanding started operations may retain the internal state until completion.

### Handshake

```cpp
vix::network::Operation<void> handshake(vix::network::OperationOptions = {});
```

Returns a lazy `Operation<void>`. The operation begins when driven by the Network execution model. A successful client handshake includes provider certificate-chain validation and the configured DNS or IP identity check; a successful server handshake does not authenticate a client.

### Receive

```cpp
vix::network::Operation<std::size_t> receive(std::span<std::byte>, vix::network::OperationOptions = {});
```

Returns a lazy `Operation<std::size_t>` and borrows the writable output span until terminal completion. Success reports the actual plaintext byte count, which may be less than the span size. An empty span succeeds with zero without reading. A peer `close_notify` is reported as `peer_closed`; unannounced transport closure is `peer_truncated`.

### Send

```cpp
vix::network::Operation<void> send(std::span<const std::byte>, vix::network::OperationOptions = {});
```

Returns a lazy `Operation<void>` and borrows the input span until terminal completion. An empty span succeeds without transfer. The current implementation rejects an input span larger than 32 KiB with `resource_limit`. Success means TLS consumed the supplied plaintext and Network accepted the emitted ciphertext, not that the peer application consumed it. Failure or cancellation after protocol entry may invalidate the channel, and the API does not report a partial plaintext count.

### Shutdown

```cpp
vix::network::Operation<void> shutdown(vix::network::OperationOptions = {});
```

Returns a lazy `Operation<void>` for bidirectional TLS `close_notify` exchange. Success requires both local notification transmission and peer notification observation. Success, failure, or cancellation retires this channel; an interrupted shutdown does not establish authenticated closure.

### Close

```cpp
void close() noexcept;
```

Requests an abortive close, cancels active operations, and invalidates the channel. It does not exchange TLS `close_notify`. Started operations remain retained until their Network children reach terminal completion.

<!-- version-history:tls-http-integration:start -->
## Version history

<p class="technical-scroll-hint">Scroll horizontally to see every column.</p>
<div class="technical-table-scroll" role="region" aria-label="tls-http-integration version history" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Applies to</th><th scope="col"><a href="/docs/statuses/#behavior-status">Status</a></th><th scope="col">Observable behavior</th><th scope="col">Remaining limits</th></tr></thead><tbody><tr><td>3.0.0</td><td>TlsChannel owned by a persistent HTTPS server session</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Known issue</span></td><td>After an authenticated client close_notify, HTTP transport retirement could prevent the reciprocal alert from completing; the client could report unexpected EOF.</td><td>The public TlsChannel::shutdown() contract itself was unchanged.</td></tr><tr><td>3.0.1</td><td>Persistent HTTPS integration with TlsChannel</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Addressed</span></td><td>The HTTP session handles peer close_notify before retiring its TLS transport and attempts reciprocal shutdown.</td><td>TlsChannel::shutdown() still requires both notifications for success. Abortive close, transport EOF, cancellation and incomplete HTTP messages do not become graceful completion.</td></tr></tbody></table></div>

Source for the behavior above: [Vix 3.0.0](https://github.com/vixcpp/vix/blob/53e3ca96b8f89355fa272e1c937568025de93f05/domains/http/src/PersistentSession.cpp) · [Vix 3.0.1](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/http/src/PersistentSession.cpp). Execution examples elsewhere on this page retain their stated versions.
<!-- version-history:tls-http-integration:end -->

## Contract

The channel owns the claimed transport exclusively. Once a `TcpConnection` is moved into a successful channel creation, do not use the original connection. A moved-from channel supports destruction, assignment, and `close()` only. Configuration objects may be released after creation because the session retains the provider context it needs.

Operations are lazy Network operations. A returned operation must be driven and its terminal `Completion` observed before releasing borrowed input or output memory. A cancellation request or deadline expiration does not make a buffer immediately reusable. One logical read and one logical write may overlap; a second operation in the same direction conflicts. Shutdown conflicts with active stream operations. Concurrent access to the same channel handle, especially move, destruction, or close while other code accesses it, requires coordination. A cooperative provider also imposes owner-thread affinity.

A failed handshake after provider entry and an interrupted send after protocol entry invalidate the channel. Shutdown always retires it. No operation promises that the remote application processed sent data. Use the application protocol to determine message completion.

## Example

Given an established `vix::network::TcpConnection connection` and a valid `TlsClientConfig config`, claiming the transport does not yet authenticate the peer:

```cpp
auto created = vix::tls::TlsChannel::create_client(
    std::move(connection), config);

if (created)
{
    vix::tls::TlsChannel channel = created.take();
    auto handshake = channel.handshake();
    // Drive the operation and inspect its Completion before application I/O.
    // Keep channel alive until handshake and any later operations complete.
}
```

The handshake is an operation requiring Network progress. See the [complete authenticated exchange](/docs/domains/tls/getting-started/) for operation completion and cleanup.

## Source code

The links below identify the earlier reference inventory snapshot. The version history above links to the published Vix 3.0.1 HTTP integration; it does not describe a change to the public TLS channel contract.

- [TlsChannel.hpp, lines 23–65](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsChannel.hpp#L23-L65) declares the channel and buffer lifetime requirements.
- [TlsChannel.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsChannel.cpp) creates channels and forwards public operations.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/PrivateChannel.cpp) implements operation progress, cancellation, closure, and ownership.

## Related documentation

- [TLS concepts](/docs/domains/tls/handshake-and-lifecycle/)
- [TLS shutdown and truncation](/docs/domains/tls/shutdown-and-truncation/)
- [Network operations](/docs/reference/network/types/operation/)
- [Standard completion](/docs/reference/standard/types/completion/)
- [TLS error identities](/docs/reference/tls/errors/)
