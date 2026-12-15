# Production considerations and limits

A long-running TLS program needs an explicit policy for trust anchors, certificate renewal, private-key access, handshake and I/O deadlines, session count, memory, unexpected closure and error reporting. The current public API does not hot-reload contexts, rotate certificates, automatically renew keys, impose a global session limit, retry exchanges or reconnect. Recreate configuration and new channels when trust or credentials change; established sessions retain their original context and negotiated state.

A handshake consumes CPU, memory and transport capacity before application authentication or authorization is complete. Set admission limits outside TLS, use deadlines appropriate to the application, and close failed channels. The driver uses bounded internal staging and a 32 KiB per-call plaintext send limit, but total memory grows with concurrent sessions and with application-owned buffers. OpenSSL certificate processing also has provider and configured limits. A successful test does not establish a universal memory or latency bound.

The client authenticates a server only when the expected identity and trust policy are correct. The server does not authenticate clients through this API. Certificate validity checks rely on the host clock; this API does not configure CRL/OCSP checks. It does not expose ALPN, custom cipher suites/groups, session resumption controls or TLS 1.3 early data. Provider support for any of these is not a Vix public capability. The application remains responsible for authorization, framing, replay-sensitive behavior, plaintext handling and safe logging.

The component is implemented and installed in the tested Linux SDK, but these local tests are not an independent security audit, FIPS validation, certification or blanket production qualification. Evaluate the documented contracts against your own threat model and platform. Keep Vix, OpenSSL and trust material maintained; preserve authentication failures rather than weakening verification to make a connection succeed.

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
