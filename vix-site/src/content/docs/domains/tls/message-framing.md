## TLS message framing {#message-framing}

TLS authenticates and protects a byte stream; it does not preserve application message boundaries. A call to [`send()`](/docs/reference/tls/types/tlschannel/#send) can create one or more TLS records, and a [`receive()`](/docs/reference/tls/types/tlschannel/#receive) can return only part of a message. A TCP packet or TLS record is never a substitute for an application frame.

```text
send("HELLO"); send("WORLD");
receive: "HE" / "LLOWOR" / "LD"
stream:  "HELLOWORLD"
```

The order of bytes is preserved in a successful stream. The divisions shown above are illustrative; an application must work with any positive fragment size and with multiple messages in one read.

### Choose a completion rule {#message-framing--choose-a-completion-rule}

| Strategy | Completion and retained data | Limits and interruption |
| --- | --- | --- |
| Fixed size | Read until the known count is reached. Request at most the remaining bytes, as the [loopback example](/docs/domains/tls/#getting-started) does. | Reject a count above the protocol maximum. Failure or closure before the count is reached leaves an incomplete message. |
| Delimiter | Scan the accumulated bytes; a read can contain several delimiters and a prefix of the next message. Keep the unconsumed suffix. | Cap the scan and accumulated size. Define escaping if payload may contain the delimiter. An unterminated suffix is incomplete. |
| Length prefix | Read the entire fixed-width header, decode it in the protocol's specified byte order, validate the length, then read exactly that many body bytes. Keep any following bytes for the next frame. | Set a maximum **before** allocating from the untrusted length. Reject overflow, invalid encoding and a connection closed mid-frame. |
| End of authenticated stream | Read until [`peer_closed`](/docs/reference/tls/errors/peer_closed/) indicates a received TLS `close_notify`. | Suitable only when one message occupies the remaining stream. [`peer_truncated`](/docs/reference/tls/errors/peer_truncated/) is not an authenticated message terminator. |

For example, a protocol with a four-byte unsigned big-endian length can decode `00 00 01 00` as 256 bytes. The receiver must first collect all four header bytes, check `length <= configured_maximum`, then collect the body. If a read includes the next header, retain those bytes instead of discarding them. A size of zero needs an explicit protocol meaning. Do not allocate the advertised length until validation succeeds.

TLS protects bytes in transit; it does not validate whether their contents match your protocol. Define how an incomplete frame, duplicate request, unsupported version, malformed length and authentication failure affect the application transaction. A successful local write does not certify that the peer parsed the frame. When that matters, add an application acknowledgment and make retries safe for that protocol.

### Large transfers {#message-framing--large-transfers}

Split a large message or file into bounded writes: the current implementation rejects a nonempty `send()` span above 32 KiB with [`resource_limit`](/docs/reference/tls/errors/resource_limit/). Reuse a bounded buffer only after its operation reaches terminal completion. Track the cumulative byte count independently of individual reads, and validate the final size or digest when the application protocol requires it. A failed send may already have emitted ciphertext; do not blindly resend a chunk without a protocol rule for duplication.

### Source code {#message-framing--source-code}

- [TLS channel interface](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsChannel.hpp).
- [TLS stream implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/PrivateChannel.cpp).

### Related documentation {#message-framing--related-documentation}

- [Getting started: complete fixed-size reads](/docs/domains/tls/#getting-started)
- [Secure streams](/docs/domains/tls/#secure-streams)
- [Network streams and framing](/docs/domains/network/#streams-and-framing)
- [Shutdown and truncation](/docs/domains/tls/#shutdown-and-truncation)

### Specifications and external references {#message-framing--specifications-and-external-references}

- [TLS 1.3 application data and closure, RFC 9846](https://www.rfc-editor.org/info/rfc9846/)
