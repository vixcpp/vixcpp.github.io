## TLS peer identity and SNI {#peer-identity-and-sni}

A TLS client must know **which service** it intends to authenticate before connecting. The Network endpoint chooses where TCP connects; [`PeerIdentity`](/docs/reference/tls/types/peeridentity/) chooses the identity the certificate must establish; SNI requests a server certificate during negotiation. They can be related but are not interchangeable.

| Value | Example | Purpose |
| --- | --- | --- |
| TCP endpoint | `127.0.0.1:49152` | Route the connection. Network does not resolve DNS for TLS. |
| Reference identity | DNS `peer.example` | Compare with the certificate after chain verification. |
| SNI | `peer.example` | Let a server select a certificate; it does not authenticate that certificate. |
| Trust source | `certs/ca.pem` | Select the CA accepted for certificate path validation. |

The [local client/server example](/docs/domains/tls/#getting-started) connects to `127.0.0.1` but authenticates `peer.example`. This is valid because the certificate carries a matching DNS subject alternative name (SAN) and the client explicitly trusts its issuing CA. A DNS SAN does not authenticate the server when the client selects an IP reference identity; that requires an IP address SAN. Conversely, a matching SAN under an untrusted chain is insufficient.

### DNS reference identities {#peer-identity-and-sni--dns-reference-identities}

[`TlsClientConfig::create()`](/docs/reference/tls/types/tlsclientconfig/#create) rejects empty, non-ASCII, NUL-containing or malformed DNS input. The current validator accepts dot-separated labels of at most 63 bytes each and at most 253 bytes overall. A label begins and ends with an ASCII letter or digit; an interior hyphen is allowed. Leading, trailing or repeated dots fail. Internationalized names need an application-controlled ASCII form before configuration; Vix does not perform IDNA conversion. These syntax checks do not establish that the name exists in DNS.

During handshake OpenSSL checks the DNS name against certificate `dNSName` SANs. The current configuration disables subject Common Name fallback and partial wildcard matching; do not treat a CN-only certificate as sufficient. Other wildcard behavior follows the provider's configured hostname-check rules. A name mismatch is reported as [`peer_identity_mismatch`](/docs/reference/tls/errors/peer_identity_mismatch/) when that distinction is available.

### IP reference identities {#peer-identity-and-sni--ip-reference-identities}

Select [`PeerIdentityKind::ip_address`](/docs/reference/tls/enums/peeridentitykind/#ip-address) for a numeric IPv4 or IPv6 identity. The value must be accepted by the platform's numeric IP parser; a URL, port, zone suffix or DNS name is not an IP identity here. OpenSSL checks an IP SAN, not a DNS SAN. An address used only to route a DNS-authenticated connection does not need to be an IP SAN.

### SNI is independent {#peer-identity-and-sni--sni-is-independent}

[`server_name`](/docs/reference/tls/types/tlsclientoptions/#server-name) accepts a DNS name. If absent and the reference identity is DNS, that identity is used as SNI. An IP reference identity has no automatic SNI. An explicit SNI can differ from `expected_peer`, for example when a deployment routes to one certificate configuration under a separate reference identity; the certificate is still checked against `expected_peer`. Do not change the reference identity merely to make an unexpected certificate pass.

TLS does not perform DNS resolution or discover the correct reference identity from the TCP address. Applications must derive the intended identity from trusted configuration or protocol context and avoid granting trust to a certificate received over an unauthenticated connection.

### Source code {#peer-identity-and-sni--source-code}

- [Peer identity and options declarations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsConfig.hpp).
- [Identity validation and SNI defaults](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsConfig.cpp).

### Related documentation {#peer-identity-and-sni--related-documentation}

- [Certificates and identity](/docs/domains/tls/#certificates-and-identity)
- [Configuration and trust](/docs/domains/tls/#configuration-and-trust)
- [Authentication failures](/docs/reference/tls/errors/authentication_failed/)

### Specifications and external references {#peer-identity-and-sni--specifications-and-external-references}

- [Service identity, RFC 9525](https://www.rfc-editor.org/info/rfc9525/)
- [SNI extension, RFC 6066](https://www.rfc-editor.org/info/rfc6066/)
- [OpenSSL hostname checks](https://docs.openssl.org/3.5/man3/SSL_set1_host/)
