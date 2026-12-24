## Certificates and peer identity {#certificates-and-identity}

An X.509 leaf certificate associates a public key with identifiers and validity constraints. An intermediate certificate may link that leaf to a root. A trust anchor is accepted because the client deliberately installed or selected it, not because it appeared in a peer-provided chain. OpenSSL validates the chain against loaded roots and its certificate policy during the handshake. The application supplies the reference identity it expects; a valid chain for a different identity is rejected.

[`PeerIdentity`](/docs/reference/tls/types/peeridentity/) has a [`kind`](/docs/reference/tls/types/peeridentity/#kind) of `dns_name` or `ip_address` and a [`value`](/docs/reference/tls/types/peeridentity/#value). DNS input must be a nonempty ASCII sequence of labels, at most 253 bytes total and 63 bytes per label, with alphanumeric boundaries and hyphens only inside labels. The implementation rejects embedded NUL, leading/trailing dots, empty labels and other characters. IP input must parse as numeric IPv4 or IPv6. This is syntax validation, not DNS resolution or service discovery. The implementation configures OpenSSL DNS name or IP subject-alternative-name checking accordingly. For DNS names it disables subject Common Name fallback and partial wildcards; other OpenSSL wildcard rules still apply.

```text
TCP endpoint:     127.0.0.1:port       where to connect
SNI:              peer.example         optional name sent to choose a certificate
expected_peer:    peer.example         identity that must match the certificate
trusted root:     local CA certificate  authority selected by the client
```

These values serve different purposes. SNI does not authenticate a certificate. An IP connection can legitimately expect a DNS identity when the application knows that identity; an IP reference identity instead requires a matching IP address entry. A mismatch is reported as [`peer_identity_mismatch`](/docs/reference/tls/errors/peer_identity_mismatch/); a chain rejected under the configured trust policy is classified as [`authentication_failed`](/docs/reference/tls/errors/authentication_failed/) when OpenSSL exposes that distinction. Provider and protocol failures can also occur, so callers must inspect the actual completion.

The reference identity and selected trust anchor are separate client options. For example, a client that expects `peer.example` and deliberately trusts only a project-local CA can configure them together:

```cpp
vix::tls::TlsClientOptions options;
options.expected_peer = {vix::tls::PeerIdentityKind::dns_name, "peer.example"};
options.ca_file = "certs/ca.pem";
options.use_system_trust = false;
```

The fragment requires `<vix/tls/TlsConfig.hpp>` and was syntax-checked with the installed SDK. The CA file must be selected from a trusted source; these assignments alone neither load it nor authenticate a peer. [`TlsClientConfig::create()`](/docs/reference/tls/types/tlsclientconfig/#create) loads trust material, and the [handshake](/docs/domains/tls/#handshake-and-lifecycle) performs peer verification.

OpenSSL checks validity periods as part of certificate path verification. That depends on a meaningful system clock. This public API does not configure CRLs or OCSP and does not promise certificate revocation checking. A certificate accepted under the configured roots may still be inappropriate for the application's purpose. The application owns root provenance, renewal, key protection and authorization policy. [RFC 5280](https://www.rfc-editor.org/info/rfc5280/) defines PKIX path concepts; [RFC 9525](https://www.rfc-editor.org/info/rfc9525/) describes service identity. Vix implements the narrower DNS/IP checks described above.

### Certificate chain and trust anchor {#certificates-and-identity--certificate-chain-and-trust-anchor}

A server leaf certificate binds a public key to identities and validity constraints. Its issuing intermediate CA certificate can be followed by further intermediates up to a trusted root. The client does **not** trust a root merely because the server sent it; the root must come from the client's selected trust source. Chain validation checks signatures, validity periods and applicable certificate constraints under OpenSSL's policy. Identity validation then compares the configured DNS or IP reference identity with the appropriate SAN. Both checks are required.

```text
Trusted root CA -> intermediate CA -> server leaf -> expected DNS/IP identity
```

A certificate signing request (CSR) is material submitted to an issuer, not a certificate accepted by a TLS client. A self-signed certificate can serve as a deliberately installed private trust anchor for development, but receiving one over an unauthenticated connection does not make it trusted. Certificate validity checks need a meaningful host clock. The public Vix options do not expose a CRL, OCSP or pinning policy; do not assume revocation checking from successful path validation.

### Files accepted by Vix {#certificates-and-identity--files-accepted-by-vix}

`TlsServerOptions::certificate_chain_file` is loaded by OpenSSL as a PEM certificate chain: leaf first, followed by intermediate CA certificates in chain order. `private_key_file` is loaded as a PEM private key and checked for a match with the certificate. The client `ca_file` is loaded as PEM trust material. Vix does not expose the broader set of OpenSSL file formats, an interactive key-password callback or automatic credential-file reload. Keep private keys access-controlled and outside source control. The [getting-started project](/docs/domains/tls/#getting-started) generates a disposable CA and server certificate locally without adding that CA to system trust.

An expired or not-yet-valid certificate is rejected by provider verification under a meaningful clock. A missing intermediate can prevent path construction. A mismatched server key fails configuration creation with [`invalid_configuration`](/docs/reference/tls/errors/invalid_configuration/). A client can load a trust file successfully yet reject the server at handshake because its chain or reference identity is wrong. In none of these cases should the application disable verification as a repair.

### Source code {#certificates-and-identity--source-code}

- [TlsConfig.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsConfig.cpp)

### Related documentation {#certificates-and-identity--related-documentation}

- [Peer identity and sni](/docs/domains/tls/#peer-identity-and-sni)

### Specifications and external references {#certificates-and-identity--specifications-and-external-references}

- [RFC 5280](https://www.rfc-editor.org/info/rfc5280/)
