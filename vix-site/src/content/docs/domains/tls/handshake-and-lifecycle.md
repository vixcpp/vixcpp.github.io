## Handshake and channel lifecycle {#handshake-and-lifecycle}

A Network TCP connection is a prerequisite. `TlsChannel::create_client(std::move(tcp), config)` or `create_server(...)` claims it exclusively and creates a TLS session. Creation is synchronous setup, **not** proof of a completed handshake. A previously created ordinary TCP operation cannot be used to bypass the TLS claim; direct plaintext use of a claimed transport is rejected. The private lease mechanism is an implementation detail rather than a public transport-extension API.

```text
TCP connected -> TLS channel created -> handshake started
                                      -> Success: authenticated client channel
                                      -> Failure/Cancelled: inspect and retire
Success -> send/receive -> close_notify exchange -> transport retired
                       -> abortive close when recovery is unsafe
```

The explicit [`handshake()`](/docs/reference/tls/types/tlschannel/#handshake) returns a lazy `network::Operation<void>`. Start it with `co_await` or `network::run(provider, operation)`, then inspect `CompletionStatus`. No application plaintext is published before successful completion. The client role requires both configured chain trust and expected-identity verification. The server role uses its configured certificate/key; this API does not authenticate clients.

A handshake can require alternating TCP reads and writes. The Network provider drives those child operations; TLS does not own a separate reactor. A background provider can resume continuations on worker threads. A cooperative provider must be progressed by its owner, subject to Network's `poll()` restrictions. Merely creating a channel or waiting for wall-clock time does not drive a cooperative handshake.

A failed handshake after entering the TLS engine invalidates and closes that channel. Cancellation or deadline expiry **before** engine entry can leave it eligible for a new handshake attempt, but callers should not infer this from a generic failure; no public state-query method exposes the exact phase. Treat an unsuccessful handshake as unusable unless a documented retry case is established. Repeating a handshake after it has started otherwise returns [`operation_conflict`](/docs/reference/tls/errors/operation_conflict/). `close()` is the explicit abortive retirement path.

### Source code {#handshake-and-lifecycle--source-code}

- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/PrivateChannel.cpp)

### Related documentation {#handshake-and-lifecycle--related-documentation}

- [Interruption and recovery](/docs/domains/tls/#interruption-and-recovery)

### Specifications and external references {#handshake-and-lifecycle--specifications-and-external-references}

- [RFC 9846](https://www.rfc-editor.org/info/rfc9846/)
