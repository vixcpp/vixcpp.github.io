## Streams and framing {#streams-and-framing}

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

### Choose a framing rule {#streams-and-framing--choose-a-framing-rule}

| Rule | How to decide a record is complete | Important boundary |
| --- | --- | --- |
| Fixed width | Accumulate exactly the agreed byte count. | EOF before the count is a truncated record. |
| Delimiter | Retain bytes until a delimiter appears; process any bytes after it as the next record. | Define escaping when payloads can contain the delimiter and cap the accumulated length. |
| Length prefix | Read the entire prefix, decode its integer using an agreed byte order, validate against a maximum, then read that many payload bytes. | Reject an impossible or oversized length before allocation; preserve any bytes belonging to a later record. |
| Until EOF | Read successive chunks until a nonempty receive returns zero. | Appropriate only when connection closure itself marks the end of this transfer. It prevents further requests on that sending direction. |

These are application protocols built from [`receive()`](/docs/reference/network/types/tcpconnection/#receive), not separate Network APIs. A parser has to retain incomplete state across calls because a receive can contain half a prefix, several records or any other split. For a binary prefix, specify width, signedness and network byte order explicitly. Treat the prefix as untrusted input. A fixed maximum bounds retained payload memory; a buffer capacity alone does not bound the number of fragments an application might accumulate.

### Two directions, separate policies {#streams-and-framing--two-directions-separate-policies}

A [`TcpConnection`](/docs/reference/network/types/tcpconnection/) can have one active send and one active receive at the same time. Each direction carries an independent ordered byte stream. Full duplex does not authorize two simultaneous sends or two simultaneous receives on the same connection. If a request and response protocol waits for a complete response before sending further input, verify that the peer can make progress under that rule. Otherwise both peers may wait for data or for the other side to drain a full socket buffer.

[`shutdown_write()`](/docs/reference/network/types/tcpconnection/#shutdown-write) can signal that the local program will send no more bytes while retaining the receiving side. It is useful for a protocol delimited by EOF, but its success does not prove that the peer read, decoded or accepted the bytes. [Shutdown and cleanup](/docs/domains/network/#shutdown-and-cleanup) explains the resource sequence.
