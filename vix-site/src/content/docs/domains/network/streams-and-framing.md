# Streams and framing

TCP presents an ordered byte stream in each direction. It does not expose application messages. A `send()` of five bytes can be observed as several receives; one receive can contain bytes from several sends. Applications that need records must define framing, such as a fixed width, length prefix or delimiter, and parse incrementally. Validate lengths before allocating storage and impose an application-defined maximum. Vix Network does not provide an automatic framing or text-encoding layer.

[`receive(span<byte>)`](/docs/reference/network/types/tcpconnection/#receive) borrows writable storage until its operation reaches terminal completion. A successful result is the actual byte count, which may be smaller than the span. With a nonempty span, zero means the peer has ended its sending side after queued bytes are consumed. With an empty span, zero means no data was requested and says nothing about the peer. Temporary lack of data keeps an active receive pending; it is not EOF. The byte buffer must remain allocated and must not be concurrently modified while a receive is active.

[`send(span<const byte>)`](/docs/reference/network/types/tcpconnection/#send) borrows immutable bytes until terminal completion. Unlike a single native socket write, it continues until the entire span has been accepted locally or another terminal condition wins. Success does not mean remote receipt, application processing or persistence. Failure, cancellation or timeout may occur after a prefix was accepted, but the API does not expose a final prefix count for those outcomes. Blind retry can duplicate bytes at the peer. A protocol that needs exactly-once effects must supply its own identifiers and recovery rules.

```text
application:  [length][payload A][length][payload B]
TCP stream:   0..N bytes in each receive; boundaries can fall anywhere
parser:       retain incomplete prefix and payload until one full record exists
```

A producer can fill finite OS send buffers faster than a peer drains them. The send then remains pending; the current API has no application-facing connection capacity limit or output queue size. Bound the number and size of outstanding application messages. A timeout or cancellation stops the operation state but does not undo bytes already accepted by the socket.

For a fixed four-byte record, the caller must use each returned count to advance the writable span. This fragment assumes an established `connection` on `provider`. It stops on EOF before the record is complete and leaves error handling to the enclosing function:

```cpp
std::array<std::byte, 4> record{};
std::size_t filled = 0;

while (filled < record.size())
{
    auto observed = vix::network::run(
        provider, connection.receive(std::span<std::byte>{record}.subspan(filled)));
    if (!observed || observed.value().status() != vix::CompletionStatus::Success)
    {
        return;
    }

    const std::size_t count = observed.value().value();
    if (count == 0)
    {
        // EOF occurred before a complete record arrived.
        return;
    }
    filled += count;
}
```

The record buffer stays alive through every `run()` call, including a pending receive. This loop consumes one record; if the peer sent more bytes, they remain in the TCP stream for later receives. A real protocol should also specify how to handle a truncated final record and how to bound any variable-length payload.

## Source code

- [Public provider and operation declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp): launch, progression and synchronous runner.
- [TCP connection declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/TcpConnection.hpp): stream transfer and closure.
- [Network implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp): connection, listener and operation behavior.
- [Engine implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp): readiness, deadlines, continuations and shutdown.

## Related documentation

- [Network overview](/docs/domains/network/)
- [Network API reference](/docs/reference/network/)
- [Vix Standard](/docs/standard/)
- [Concurrency Domain](/docs/domains/concurrency/)
- [Platform support](/docs/domains/network/platform-support/)
- [Diagnostics](/docs/diagnostics/)
