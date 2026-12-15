# Authenticated shutdown and truncation

TLS `close_notify` is a protocol alert authenticated under the established session. TCP EOF is only a transport event. If a peer closes TCP without a valid TLS close notification, the public read path reports [`peer_truncated`](/docs/reference/tls/errors/peer_truncated/) rather than clean completion. A received `close_notify` is reported as [`peer_closed`](/docs/reference/tls/errors/peer_closed/) and permits explicit graceful shutdown. An application must still decide whether its own message exchange was complete; an alert cannot certify application-level processing.

[`TlsChannel::shutdown()`](/docs/reference/tls/types/tlschannel/#shutdown) starts a lazy bidirectional `close_notify` exchange. It sends the local alert, waits for the peer alert, then retires the TCP transport. The first OpenSSL shutdown step can mean only that the local alert was emitted; the public operation is not successful until its full policy completes. It can wait indefinitely for an unresponsive peer without an effective deadline or cancellation. Failure or cancellation closes the channel. A timeout or transport EOF cannot be reported as authenticated peer shutdown.

[`close()`](/docs/reference/tls/types/tlschannel/#close) is abortive: it requests cancellation and transport retirement without promising a TLS close alert. Destruction releases owned state but cannot itself report whether the peer received an alert. Already started child operations retain their state until terminal completion. The application must observe those completions and keep borrowed buffers alive; releasing a C++ handle is not equivalent to finishing the protocol.

```text
clean:      local close_notify <----> peer close_notify -> shutdown Success
truncated:  TCP FIN or reset without peer close_notify -> peer_truncated
abortive:   close() -> no authenticated closure guarantee
```

A successful local write or close is not evidence that the peer application processed all plaintext. Use application-level acknowledgments where completion matters. OpenSSL's [shutdown documentation](https://docs.openssl.org/3.5/man3/SSL_shutdown/) explains the provider's alert phases; Vix's public completion follows the more specific behavior above.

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
