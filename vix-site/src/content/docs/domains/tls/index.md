# TLS

The TLS Domain adds authenticated, encrypted communication to a Vix [Network](/docs/domains/network/) TCP stream. It is a general-purpose secure transport, independent of any application protocol. Network establishes the byte-stream connection; TLS authenticates and protects data exchanged over that connection. Application authorization, message framing, input validation and protection of decrypted data remain with the application.

A [`TlsClientConfig`](/docs/reference/tls/types/tlsclientconfig/) requires an expected DNS or IP identity and a trust source. A [`TlsServerConfig`](/docs/reference/tls/types/tlsserverconfig/) loads a certificate chain and matching private key. A [`TlsChannel`](/docs/reference/tls/types/tlschannel/) takes exclusive ownership of an established TCP connection. Its explicit asynchronous `handshake()` must complete successfully before `send()` or `receive()` can expose application data. There is no public switch to disable client certificate-chain or expected-identity verification.

The audited source revision is [`1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`](https://github.com/vixcpp/vix/tree/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls). Complete local examples were built with installed `vix 3.0.0-dev.127227c` and the installed OpenSSL 3.5.9 TLS component on Linux x86-64. Source availability on another platform does not establish runtime or security qualification there.

## Communication and trust

```text
application chooses expected identity and trusted roots
              |                          |
              v                          v
       Network TCP connection -> TlsChannel -> handshake
                                           |
                              chain and identity verified
                                           |
                              application plaintext I/O
                                           |
                           close_notify exchange or abort
```

The client verifies the certificate chain through OpenSSL and checks the reference identity separately from SNI. The server proves possession of its configured private key during the handshake. The current public server configuration does not request or verify client certificates, so a successful server-side handshake does not authenticate the application client. TLS 1.2 and 1.3 are the exposed version bounds; actual negotiation also depends on the peer and provider.

## Read the contracts

- [Getting started](/docs/domains/tls/getting-started/) builds a two-process loopback exchange with a disposable CA.
- [Security model](/docs/domains/tls/security-model/) separates confidentiality, integrity, authentication and application authorization.
- [Configuration and trust](/docs/domains/tls/configuration-and-trust/) documents defaults, root selection, protocol versions and provider policy.
- [Certificates and identity](/docs/domains/tls/certificates-and-identity/) explains chain and expected-identity checks.
- [Handshake and lifecycle](/docs/domains/tls/handshake-and-lifecycle/) traces the transition from TCP to authenticated application data.
- [Secure streams](/docs/domains/tls/secure-streams/) covers borrowing, transfer boundaries, buffering and partial progress.
- [Cancellation and deadlines](/docs/domains/tls/cancellation-and-deadlines/) explains interrupted operations and session reuse.
- [Shutdown and truncation](/docs/domains/tls/shutdown-and-truncation/) distinguishes `close_notify` from TCP EOF.
- [Ownership and concurrency](/docs/domains/tls/ownership-and-concurrency/) documents transport transfer, simultaneous operations and cleanup.
- [Provider and platform support](/docs/domains/tls/provider-and-platform/) covers OpenSSL, SDK linking and validation limits.
- [Production considerations](/docs/domains/tls/production-considerations/) covers trust lifecycle and resource policy.
- [Troubleshooting](/docs/domains/tls/troubleshooting/) maps failures to their security meaning.
- [API reference](/docs/reference/tls/) indexes every explicit public declaration and error identity.

## Source code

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
- [Engineering analysis of transport, TLS, and HTTP boundaries](/engineering/qualification/tls-http/)

## Specifications and external references

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/): current TLS 1.3 specification; it supersedes RFC 8446 and RFC 5246.
- [Service identity in TLS, RFC 9525](https://www.rfc-editor.org/info/rfc9525/): identity concepts; Vix exposes a narrower DNS/IP policy.
- [OpenSSL 3.5 documentation](https://docs.openssl.org/3.5/): provider behavior. Vix exposes only the configuration documented here.
