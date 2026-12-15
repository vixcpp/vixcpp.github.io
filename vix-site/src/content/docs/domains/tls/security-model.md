# Security model

A TCP connection establishes a transport path; it does not identify the remote program or protect bytes from observation. TLS adds a handshake that negotiates protocol parameters and keys. Once the client has successfully checked the certificate chain **and** its configured reference identity, the channel can protect application data for that authenticated connection. Confidentiality limits passive observation; record integrity detects tampering. Neither property grants the peer application permission to perform an operation.

| Boundary | Established by a successful operation | Still required from the application |
| --- | --- | --- |
| Network `connect()` | A TCP connection to the selected numeric endpoint. | Choose the intended service and handle later transport failure. |
| Client TLS `handshake()` | OpenSSL accepts a chain under loaded trust roots and matches the configured DNS/IP identity. | Supply the correct reference identity and trusted roots; decide authorization policy. |
| Server TLS `handshake()` | The configured certificate/key participate in a negotiated TLS session. | Decide who may connect. The current public server API does not authenticate clients. |
| `send()` | Plaintext was consumed by TLS and emitted ciphertext was accepted by Network. | Define message framing and acknowledge application-level processing when needed. |
| `shutdown()` | A bidirectional `close_notify` exchange completed under the public shutdown policy. | Decide whether the application protocol exchange was complete. |

The client defaults to OpenSSL's default trust locations. An optional CA file adds trust. Setting `use_system_trust = false` requires `ca_file`; this is useful for a deliberately scoped trust policy, but the CA material must be independently authenticated. The API does not expose an insecure verification bypass. It also does not implement application authorization, sandboxing, storage encryption, automatic secret erasure, replay-proof application transactions or traffic-analysis protection.

The server configuration does not expose mutual TLS. SNI is a routing hint sent during negotiation, **not** the identity comparison. The `expected_peer` value controls verification. Connecting to a numeric IP while expecting a DNS identity is supported when the certificate has the matching DNS subject alternative name; the IP used for TCP routing and the DNS identity are different values. [Certificate and identity checks](/docs/domains/tls/certificates-and-identity/) explains this distinction.

OpenSSL handles cryptographic algorithms, certificate path processing and TLS records. Vix chooses a constrained public policy and maps outcomes into Standard `Result` and `Completion` values. The application must keep OpenSSL and Vix updated, protect private keys and decrypted data, validate untrusted plaintext, bound resource use and define what an interrupted exchange means. A successful functional test is not a cryptographic audit or compliance certification.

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
