# Certificates and peer identity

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

The fragment requires `<vix/tls/TlsConfig.hpp>` and was syntax-checked with the installed SDK. The CA file must be selected from a trusted source; these assignments alone neither load it nor authenticate a peer. [`TlsClientConfig::create()`](/docs/reference/tls/types/tlsclientconfig/#create) loads trust material, and the [handshake](/docs/domains/tls/handshake-and-lifecycle/) performs peer verification.

OpenSSL checks validity periods as part of certificate path verification. That depends on a meaningful system clock. This public API does not configure CRLs or OCSP and does not promise certificate revocation checking. A certificate accepted under the configured roots may still be inappropriate for the application's purpose. The application owns root provenance, renewal, key protection and authorization policy. [RFC 5280](https://www.rfc-editor.org/info/rfc5280/) defines PKIX path concepts; [RFC 9525](https://www.rfc-editor.org/info/rfc9525/) describes service identity. Vix implements the narrower DNS/IP checks described above.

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

## Specifications and external references

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/): current TLS 1.3 specification; it supersedes RFC 8446 and RFC 5246.
- [Service identity in TLS, RFC 9525](https://www.rfc-editor.org/info/rfc9525/): identity concepts; Vix exposes a narrower DNS/IP policy.
- [OpenSSL 3.5 documentation](https://docs.openssl.org/3.5/): provider behavior. Vix exposes only the configuration documented here.
