## TLS guarantees and limitations {#guarantees-and-limitations}

TLS protects a Network TCP stream after an explicit handshake. The security result depends on the client choosing the correct [reference identity](/docs/reference/tls/types/peeridentity/) and trust anchors. A successful TCP connection or channel construction is not authentication. A successful client handshake verifies the server certificate chain under the configured trust policy and checks the expected DNS or IP identity. A successful server handshake establishes an encrypted session with the configured server credential; the public server API does not authenticate the client.

### Public capabilities {#guarantees-and-limitations--public-capabilities}

| Capability | Boundary |
| --- | --- |
| Client and server channels | One [`TlsChannel`](/docs/reference/tls/types/tlschannel/) owns one established Network TCP connection. |
| TLS 1.2 and 1.3 | [`TlsVersion`](/docs/reference/tls/enums/tlsversion/) bounds negotiation; the peer and OpenSSL must support a common version. |
| Trust | System default OpenSSL verify paths and/or an explicit PEM CA file. Client chain and DNS/IP identity verification cannot be disabled through this API. |
| Data | A protected byte stream, with one logical read and one logical write active together. Application message framing remains external. |
| Control | Network operations support cancellation and monotonic deadlines. Their outcomes do not undo bytes already transmitted. |
| Closure | Successful public `shutdown()` exchanges both TLS `close_notify` alerts. `close()` is abortive. Raw TCP EOF before the peer alert is truncation. |

### Application responsibilities {#guarantees-and-limitations--application-responsibilities}

Choose and authenticate trust material independently of the connection being verified. Define authorization and message boundaries, reject oversized or malformed input, bound accepted connections and application queues, and set deadlines appropriate to each phase. Keep borrowed buffers alive through terminal completion and coordinate concurrent access to channel handles and application data. Protect credentials and decrypted content on disk and in logs. An application acknowledgment is needed when peer processing or persistence matters: a successful [`send()`](/docs/reference/tls/types/tlschannel/#send) only establishes local acceptance of emitted ciphertext by Network.

### Outside the public API {#guarantees-and-limitations--outside-the-public-api}

The headers expose no mTLS client-certificate request, ALPN selection, certificate pinning, configurable CRL/OCSP policy, ACME or automatic renewal, arbitrary cipher suite selection, DTLS, QUIC, DNS resolution, general cryptography interface, or switch to disable server verification. OpenSSL may implement some of these internally; they are not configurable Vix TLS contracts. Session resumption and early data have no public control here. TLS does not provide application authorization, framing, storage encryption or denial-of-service isolation.

### Availability and qualification {#guarantees-and-limitations--availability-and-qualification}

The published TLS component is selected separately in the native SDK. The stable source builds it with OpenSSL 3.5.9 or later in the 3.5 line and with a Network provider on Linux, macOS or Windows. Android and WASI are excluded by the TLS build gate. A build path is not evidence of equivalent runtime security behavior on every host. Consult [provider and platform support](/docs/domains/tls/#provider-and-platform) for the scope of available qualification and [production considerations](/docs/domains/tls/#production-considerations) for operational policy. No FIPS certification, global resource ceiling, fairness, hard real-time deadline or universal safe retry is promised.

### Source code {#guarantees-and-limitations--source-code}

- [Public TLS declarations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsChannel.hpp).
- [TLS build dependencies](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/CMakeLists.txt).

### Related documentation {#guarantees-and-limitations--related-documentation}

- [Security model](/docs/domains/tls/#security-model)
- [Certificates and identity](/docs/domains/tls/#certificates-and-identity)
- [Shutdown and truncation](/docs/domains/tls/#shutdown-and-truncation)
- [TLS API reference](/docs/reference/tls/)

### Specifications and external references {#guarantees-and-limitations--specifications-and-external-references}

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/)
- [Service identity, RFC 9525](https://www.rfc-editor.org/info/rfc9525/)
