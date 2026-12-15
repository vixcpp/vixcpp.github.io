# Handshake and channel lifecycle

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

## Source code

- [TLS configuration declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp) — client and server options and context handles.
- [TLS channel declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsChannel.hpp) — transport association and secure stream operations.
- [Configuration implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp) — validation, trust loading, version bounds and OpenSSL context setup.
- [Channel implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/PrivateChannel.cpp) — handshake, I/O, cancellation and shutdown orchestration.
- [OpenSSL driver](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/OpenSslDriver.cpp) — provider calls and verification classification.

## Related documentation

- [TLS overview](/docs/domains/tls/)
- [TLS API reference](/docs/reference/tls/)
- [Network Domain](/docs/domains/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Diagnostics](/docs/diagnostics/)

## Specifications and external references

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/) — current TLS 1.3 specification; it supersedes RFC 8446 and RFC 5246.
- [Service identity in TLS, RFC 9525](https://www.rfc-editor.org/info/rfc9525/) — identity concepts; Vix exposes a narrower DNS/IP policy.
- [OpenSSL 3.5 documentation](https://docs.openssl.org/3.5/) — provider behavior. Vix exposes only the configuration documented here.
