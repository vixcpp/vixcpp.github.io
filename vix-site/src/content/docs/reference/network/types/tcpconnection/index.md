# vix::network::TcpConnection

**Header:** `<vix/network/TcpConnection.hpp>` · **Namespace:** `vix::network`

Move-only owner of one TCP byte-stream connection. One receive and one send can be active concurrently.

## Public declaration and members

```cpp
class TcpConnection
{
public:
    TcpConnection(TcpConnection&&) noexcept;
    TcpConnection(const TcpConnection&) = delete;
    TcpConnection& operator=(TcpConnection&&) = delete;
    TcpConnection& operator=(const TcpConnection&) = delete;
    ~TcpConnection();

    vix::Result<void> close();
    vix::Result<void> shutdown_write();
    Operation<std::size_t> receive(std::span<std::byte>, OperationOptions = {});
    Operation<void> send(std::span<const std::byte>, OperationOptions = {});

private:
    // Owning connection state and implementation access omitted from this excerpt.
};
```

| Member | Observable contract |
| --- | --- |
| [`Move constructor`](#move-constructor) | Transfers public ownership without creating another connection. |
| [`Copy constructor`](#copy-constructor) | Copying is unavailable. |
| [`Move assignment`](#move-assignment) | Move assignment is unavailable. |
| [`Copy assignment`](#copy-assignment) | Copy assignment is unavailable. |
| [`Destructor`](#destructor) | Releases owned state; destructor cannot report native close errors. |
| [`close()`](#close) | Closes both directions. Active I/O returns operation_in_progress; repeated close is supported and replays prior close error. |
| [`shutdown_write()`](#shutdown-write) | Half-closes local sending direction. Receive remains available; active send is refused. |
| [`receive()`](#receive) | Borrows writable storage until terminal completion. Success returns actual byte count; zero with nonempty span is EOF. |
| [`send()`](#send) | Borrows unchanged bytes until terminal completion. Success means full span locally accepted; failure may have transmitted a prefix. |

### Move constructor

```cpp
TcpConnection(TcpConnection &&) noexcept;
```

Transfers public ownership without creating another connection.

### Copy constructor

```cpp
TcpConnection(const TcpConnection &) = delete;
```

Copying is unavailable.

### Move assignment

```cpp
TcpConnection &operator=(TcpConnection &&) = delete;
```

Move assignment is unavailable.

### Copy assignment

```cpp
TcpConnection &operator=(const TcpConnection &) = delete;
```

Copy assignment is unavailable.

### Destructor

```cpp
~TcpConnection();
```

Releases owned state; destructor cannot report native close errors.

### Close

```cpp
vix::Result<void> close();
```

Closes both directions. Active I/O returns operation_in_progress; repeated close is supported and replays prior close error.

### Shutdown write

```cpp
vix::Result<void> shutdown_write();
```

Half-closes local sending direction. Receive remains available; active send is refused.

### Receive

```cpp
Operation<std::size_t> receive(std::span<std::byte>, OperationOptions = {});
```

Borrows writable storage until terminal completion. Success returns actual byte count; zero with nonempty span is EOF.

### Send

```cpp
Operation<void> send(std::span<const std::byte>, OperationOptions = {});
```

Borrows unchanged bytes until terminal completion. Success means full span locally accepted; failure may have transmitted a prefix.

## Transfer, ownership and failure contract

`receive()` and `send()` are lazy operations. A receive buffer must remain valid and writable; send bytes must remain valid and unchanged. Their lifetime extends to terminal completion, including cancellation or timeout. At most one operation in each direction may be active; violating that limit is a contract fault, not an ordinary failure result. A failed send exposes no partial byte count even if a prefix reached the socket. `close()` rejects active I/O, and `shutdown_write()` leaves receiving available. After move construction, `close()` on the source succeeds and `shutdown_write()` reports `peer_closed`, but calling `receive()` or `send()` on it violates the contract and currently terminates. Destruction releases the public handle; a started operation can retain internal state until it completes.


## Example

Given a connected `TcpConnection` and its provider, this receives at most the buffer size:

```cpp
std::array<std::byte, 64> buffer{};
auto result = vix::network::run(provider, connection.receive(buffer));

if (result && result.value().status() == vix::CompletionStatus::Success)
{
    const auto count = result.value().value();
    // count may be less than buffer.size(); zero means EOF here.
}
```

Keep `buffer` alive through terminal completion. The [loopback exchange](/docs/domains/network/getting-started/) also sends data, observes EOF, and closes both connections.

## Source code

- [TcpConnection.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/TcpConnection.hpp#L204)
- [Network.cpp: public operation implementations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Network.cpp)
- [Engine.cpp: operation progression and shutdown](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/streams-and-framing/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
