# Configuration and trust

[`TlsClientOptions`](/docs/reference/tls/types/tlsclientoptions/) and [`TlsServerOptions`](/docs/reference/tls/types/tlsserveroptions/) are value structs consumed by their respective `Config::create()` factories. Construction validates basic fields, loads material and creates an OpenSSL context. Both config handles share immutable context state when copied. Existing sessions retain their context even if the application later changes a file on disk; there is no public hot-reload or certificate-renewal operation.

| Client field | Type and default | Contract |
| --- | --- | --- |
| [`expected_peer`](/docs/reference/tls/types/tlsclientoptions/#expected-peer) | `PeerIdentity`, default empty | Required DNS name or numeric IP reference identity. Empty and malformed values are rejected. |
| [`ca_file`](/docs/reference/tls/types/tlsclientoptions/#ca-file) | `optional<string>`, absent | PEM CA file. Adds trust when system roots are enabled; supplies the sole configured roots when they are disabled. Embedded NUL and load failures are rejected. |
| [`use_system_trust`](/docs/reference/tls/types/tlsclientoptions/#use-system-trust) | `bool`, `true` | Loads OpenSSL default verify paths. It does not promise identical operating-system trust stores on every platform. |
| [`server_name`](/docs/reference/tls/types/tlsclientoptions/#server-name) | `optional<string>`, absent | Optional DNS SNI value. Defaults to the DNS `expected_peer`; no default SNI for an IP identity. It does not replace identity verification. |
| [`minimum_version`](/docs/reference/tls/types/tlsclientoptions/#minimum-version), [`maximum_version`](/docs/reference/tls/types/tlsclientoptions/#maximum-version) | `TlsVersion`, 1.2 and 1.3 | Bound negotiation. Invalid enum values or a reversed range fail configuration. |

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
