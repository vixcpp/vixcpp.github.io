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

<!-- version-history:tls-http-integration:start -->
## Version history

<p class="technical-scroll-hint">Scroll horizontally to see every column.</p>
<div class="technical-table-scroll" role="region" aria-label="tls-http-integration version history" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Applies to</th><th scope="col"><a href="/docs/statuses/#behavior-status">Status</a></th><th scope="col">Observable behavior</th><th scope="col">Remaining limits</th></tr></thead><tbody><tr><td>3.0.0</td><td>TlsChannel owned by a persistent HTTPS server session</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Known issue</span></td><td>After an authenticated client close_notify, HTTP transport retirement could prevent the reciprocal alert from completing; the client could report unexpected EOF.</td><td>The public TlsChannel::shutdown() contract itself was unchanged.</td></tr><tr><td>3.0.1</td><td>Persistent HTTPS integration with TlsChannel</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Addressed</span></td><td>The HTTP session handles peer close_notify before retiring its TLS transport and attempts reciprocal shutdown.</td><td>TlsChannel::shutdown() still requires both notifications for success. Abortive close, transport EOF, cancellation and incomplete HTTP messages do not become graceful completion.</td></tr></tbody></table></div>

Source for the behavior above: [Vix 3.0.0](https://github.com/vixcpp/vix/blob/53e3ca96b8f89355fa272e1c937568025de93f05/domains/http/src/PersistentSession.cpp) · [Vix 3.0.1](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/http/src/PersistentSession.cpp). Execution examples elsewhere on this page retain their stated versions.
<!-- version-history:tls-http-integration:end -->

## Source code

The links below describe the earlier TLS channel source snapshot. The version history above links to the published Vix 3.0.1 HTTP integration change.

- [TLS configuration declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp): client and server options and context handles.
- [TLS channel declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsChannel.hpp): transport association and secure stream operations.
- [Configuration implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp): validation, trust loading, version bounds and OpenSSL context setup.
- [Channel implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/PrivateChannel.cpp): handshake, I/O, cancellation and shutdown orchestration.
- [OpenSSL driver](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/OpenSslDriver.cpp): provider calls and verification classification.

## Related documentation

- [TLS overview](/docs/domains/tls/)
- [TLS API reference](/docs/reference/tls/)
- [Network Domain](/docs/domains/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Diagnostics](/docs/diagnostics/)

## Specifications and external references

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/): current TLS 1.3 specification; it supersedes RFC 8446 and RFC 5246.
- [Service identity in TLS, RFC 9525](https://www.rfc-editor.org/info/rfc9525/): identity concepts; Vix exposes a narrower DNS/IP policy.
- [OpenSSL 3.5 documentation](https://docs.openssl.org/3.5/): provider behavior. Vix exposes only the configuration documented here.
