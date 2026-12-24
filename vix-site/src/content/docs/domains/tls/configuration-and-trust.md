## Configuration and trust {#configuration-and-trust}

[`TlsClientOptions`](/docs/reference/tls/types/tlsclientoptions/) and [`TlsServerOptions`](/docs/reference/tls/types/tlsserveroptions/) are value structs consumed by their respective `Config::create()` factories. Construction validates basic fields, loads material and creates an OpenSSL context. Both config handles share immutable context state when copied. Existing sessions retain their context even if the application later changes a file on disk; there is no public hot-reload or certificate-renewal operation.

| Client field | Type and default | Contract |
| --- | --- | --- |
| [`expected_peer`](/docs/reference/tls/types/tlsclientoptions/#expected-peer) | `PeerIdentity`, default empty | Required DNS name or numeric IP reference identity. Empty and malformed values are rejected. |
| [`ca_file`](/docs/reference/tls/types/tlsclientoptions/#ca-file) | `optional<string>`, absent | PEM CA file. Adds trust when system roots are enabled; supplies the sole configured roots when they are disabled. Embedded NUL and load failures are rejected. |
| [`use_system_trust`](/docs/reference/tls/types/tlsclientoptions/#use-system-trust) | `bool`, `true` | Loads OpenSSL default verify paths. It does not promise identical operating-system trust stores on every platform. |
| [`server_name`](/docs/reference/tls/types/tlsclientoptions/#server-name) | `optional<string>`, absent | Optional DNS SNI value. Defaults to the DNS `expected_peer`; no default SNI for an IP identity. It does not replace identity verification. |
| [`minimum_version`](/docs/reference/tls/types/tlsclientoptions/#minimum-version), [`maximum_version`](/docs/reference/tls/types/tlsclientoptions/#maximum-version) | `TlsVersion`, 1.2 and 1.3 | Bound negotiation. Invalid enum values or a reversed range fail configuration. |

### Select a trust policy {#configuration-and-trust--trust-policy}

The trust policy determines which *issuers* may validate a chain; [`expected_peer`](/docs/reference/tls/types/tlsclientoptions/#expected-peer) still decides which *service identity* must appear in the leaf certificate. These are independent checks.

| `use_system_trust` | `ca_file` | Effective trust source | Typical decision |
| --- | --- | --- | --- |
| `true` | Absent | OpenSSL default verify locations | Accept chains rooted in the deployment's configured defaults. |
| `true` | PEM file | Defaults plus the file | Add a deliberately selected private CA without dropping the defaults. |
| `false` | PEM file | Only the supplied file | Scope trust to a private CA whose provenance was established separately. |
| `false` | Absent | None | Rejected as [`invalid_configuration`](/docs/reference/tls/errors/invalid_configuration/); verification is never disabled by this combination. |

The label “system trust” is the option name; actual default verify locations depend on the linked OpenSSL build and its environment. Do not assume that it means the native Windows or macOS certificate store on every distribution. Adding a CA broadens the set of accepted issuers and should be a deliberate deployment decision. A PEM file loaded successfully at configuration time is not proof that a particular peer's chain or identity will pass the later handshake.

For a peer identified by a DNS name, the client must supply that name as its reference identity. The following fragments use `<vix/tls/TlsConfig.hpp>` and assume that `certs/ca.pem` contains a CA selected and trusted by the application:

```cpp
vix::tls::TlsClientOptions options;
options.expected_peer = {
    vix::tls::PeerIdentityKind::dns_name,
    "peer.example"
};
options.ca_file = "certs/ca.pem";
options.use_system_trust = false;

auto config = vix::tls::TlsClientConfig::create(options);
```

`create()` returns a [`vix::Result<TlsClientConfig>`](/docs/reference/standard/types/result/). Check it before taking the configuration. It loads the CA file immediately; constructing `options` alone does not validate trust or contact the peer. Leaving `use_system_trust` at its default `true` also loads OpenSSL's default verify paths. A successful config still does not authenticate a peer: verification happens during the handshake.

For an IP reference identity, choose `PeerIdentityKind::ip_address` and supply the numeric IP literal. `server_name` controls SNI separately. For example, a DNS reference identity may use a different SNI name only when the application has a specific reason to select that server configuration; the certificate is still checked against `expected_peer`:

```cpp
options.server_name = "service.example";
options.minimum_version = vix::tls::TlsVersion::tls_1_3;
options.maximum_version = vix::tls::TlsVersion::tls_1_3;
```

Both version fields bound negotiation. Assigning TLS 1.3 to both requires TLS 1.3 support from the peer and provider; it does not force an incompatible peer to negotiate it.

The server requires nonempty [`certificate_chain_file`](/docs/reference/tls/types/tlsserveroptions/#certificate-chain-file) and [`private_key_file`](/docs/reference/tls/types/tlsserveroptions/#private-key-file) paths without embedded NUL. OpenSSL loads a PEM certificate chain and a PEM private key and checks that the key matches. A path string is copied into the factory; the file contents become provider-managed context state. There is no password callback in this public API for interactive encrypted-key loading. Keep keys outside version control and restrict filesystem access.

```cpp
vix::tls::TlsServerOptions server_options;
server_options.certificate_chain_file = "certs/server-chain.pem";
server_options.private_key_file = "certs/server-key.pem";

auto server_config = vix::tls::TlsServerConfig::create(server_options);
```

Check `server_config` before accepting secure connections. The server's certificate and key are loaded during `create()`; a later change to either file does not update an existing config.

`TlsConfig.cpp` sets OpenSSL security level 2, disables TLS compression and renegotiation, sets a 64 KiB certificate-list limit, and configures ECDHE AES-GCM/ChaCha20 suites for TLS 1.2 and three AES-GCM/ChaCha20 suites for TLS 1.3. The application cannot override ciphers, groups, signature algorithms, ALPN or session policy through the public Vix options. Configured suites are **candidates**; negotiated properties depend on the peer and OpenSSL. Vix rejects configuration when those settings or provider entropy are unavailable. The exposed version range is TLS 1.2–1.3; older versions and invalid ranges are rejected. Current [TLS 1.3](https://www.rfc-editor.org/info/rfc9846/) and [deployment guidance](https://www.rfc-editor.org/info/rfc9325/) help interpret the protocol without implying that Vix exposes all specified features.

OpenSSL default verify paths may depend on its build and environment. Supplying `ca_file` does not automatically discard those defaults while `use_system_trust` remains true. A private-root-only configuration must explicitly set `use_system_trust = false`; do so only with a root whose provenance has been established. A failed trust load returns [`invalid_configuration`](/docs/reference/tls/errors/invalid_configuration/). The example uses a disposable CA in a project-local fixture, not a global trust-store modification.

### Source code {#configuration-and-trust--source-code}

- [TlsConfig.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsConfig.cpp)

### Related documentation {#configuration-and-trust--related-documentation}

- [Peer identity and sni](/docs/domains/tls/#peer-identity-and-sni)

### Specifications and external references {#configuration-and-trust--specifications-and-external-references}

- [RFC 9325](https://www.rfc-editor.org/info/rfc9325/)
