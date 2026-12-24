## Security model {#security-model}

A TCP connection establishes a transport path; it does not identify the remote program or protect bytes from observation. TLS adds a handshake that negotiates protocol parameters and keys. Once the client has successfully checked the certificate chain **and** its configured reference identity, the channel can protect application data for that authenticated connection. Confidentiality limits passive observation; record integrity detects tampering. Neither property grants the peer application permission to perform an operation.

| Boundary | Established by a successful operation | Still required from the application |
| --- | --- | --- |
| Network `connect()` | A TCP connection to the selected numeric endpoint. | Choose the intended service and handle later transport failure. |
| Client TLS `handshake()` | OpenSSL accepts a chain under loaded trust roots and matches the configured DNS/IP identity. | Supply the correct reference identity and trusted roots; decide authorization policy. |
| Server TLS `handshake()` | The configured certificate/key participate in a negotiated TLS session. | Decide who may connect. The current public server API does not authenticate clients. |
| `send()` | Plaintext was consumed by TLS and emitted ciphertext was accepted by Network. | Define message framing and acknowledge application-level processing when needed. |
| `shutdown()` | A bidirectional `close_notify` exchange completed under the public shutdown policy. | Decide whether the application protocol exchange was complete. |

The client defaults to OpenSSL's default trust locations. An optional CA file adds trust. Setting `use_system_trust = false` requires `ca_file`; this is useful for a deliberately scoped trust policy, but the CA material must be independently authenticated. The API does not expose an insecure verification bypass. It also does not implement application authorization, sandboxing, storage encryption, automatic secret erasure, replay-proof application transactions or traffic-analysis protection.

The server configuration does not expose mutual TLS. SNI is a routing hint sent during negotiation, **not** the identity comparison. The `expected_peer` value controls verification. Connecting to a numeric IP while expecting a DNS identity is supported when the certificate has the matching DNS subject alternative name; the IP used for TCP routing and the DNS identity are different values. [Certificate and identity checks](/docs/domains/tls/#certificates-and-identity) explains this distinction.

OpenSSL handles cryptographic algorithms, certificate path processing and TLS records. Vix chooses a constrained public policy and maps outcomes into Standard `Result` and `Completion` values. The application must keep OpenSSL and Vix updated, protect private keys and decrypted data, validate untrusted plaintext, bound resource use and define what an interrupted exchange means. A successful functional test is not a cryptographic audit or compliance certification.

### Authentication, trust and authorization {#security-model--authentication-and-authorization}

**Trust** selects which certificate authorities the client accepts. **Identity** names the service the client intended to reach. A successful client handshake needs both a valid path to an accepted trust anchor and a match for [`expected_peer`](/docs/reference/tls/types/tlsclientoptions/#expected-peer). An otherwise valid certificate for a different service is not proof of this service's identity. The application should choose these inputs before connecting; a certificate received over the unauthenticated connection is not itself a trustworthy source for either decision.

The server presents its certificate and uses its private key locally during the handshake; the private key is not sent to the client. The public [`TlsServerOptions`](/docs/reference/tls/types/tlsserveroptions/) has no field for requesting or validating a client certificate, so server handshake success does not identify a client or user. A service that needs user or client authentication must implement it at an appropriate application layer or choose a different TLS interface with a verified mutual-authentication contract. Even an authenticated client would still need authorization for particular actions. TLS does not decide whether a user may read a file, change a setting or invoke a privileged command.

| Threat or condition | What the established TLS channel addresses | Boundary left to the application |
| --- | --- | --- |
| Passive observation and in-transit modification | Encrypted, integrity-protected records after a successful handshake. | Protect plaintext before encryption and after decryption; limit metadata exposure separately. |
| Service impersonation | Client chain and DNS/IP identity verification against the chosen trust policy. | Protect the trust source and reject unexpected identities; do not silently expand trust. |
| Compromised endpoint, private key or trust anchor | No general protection once the relevant trust or endpoint is compromised. | Rotate credentials, investigate compromise and maintain trusted software. |
| Malformed or malicious application data | TLS delivers authenticated bytes, not a validated application message. | Parse defensively, apply authorization, framing and resource limits. |
| Flooding, stalled handshakes and traffic analysis | No general denial-of-service or metadata-hiding guarantee. | Admission control, deadlines, operational monitoring and protocol policy. |

The confidentiality boundary ends at the channel's plaintext buffers. Logging a decrypted request or storing a secret in an unprotected file is outside TLS protection. A successful handshake also does not make a transaction replay-safe or guarantee that the peer processed a later [`send()`](/docs/reference/tls/types/tlschannel/#send). [Shutdown and truncation](/docs/domains/tls/#shutdown-and-truncation) explains the separate evidence provided by an authenticated close alert.

### Source code {#security-model--source-code}

- [TlsChannel.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsChannel.hpp)

### Related documentation {#security-model--related-documentation}

- [Guarantees and limitations](/docs/domains/tls/#guarantees-and-limitations)

### Specifications and external references {#security-model--specifications-and-external-references}

- [RFC 9846](https://www.rfc-editor.org/info/rfc9846/)
