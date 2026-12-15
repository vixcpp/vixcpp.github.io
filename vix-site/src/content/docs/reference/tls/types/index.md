# TLS types

The configuration types describe trust, peer identity, credentials, and acceptable protocol versions. [`TlsChannel`](/docs/reference/tls/types/tlschannel/) binds a configuration to an established Network TCP connection and owns the resulting TLS session. Its handshake must complete before application data exchange.

| Public type | Responsibility |
| --- | --- |
| [`PeerIdentity`](/docs/reference/tls/types/peeridentity/) | Owns the client's expected DNS or IP identity. |
| [`TlsClientOptions`](/docs/reference/tls/types/tlsclientoptions/) | Supplies client trust, identity, SNI, and version options. |
| [`TlsServerOptions`](/docs/reference/tls/types/tlsserveroptions/) | Supplies server certificate, key, and version options. |
| [`TlsClientConfig`](/docs/reference/tls/types/tlsclientconfig/) | Owns validated client provider configuration. |
| [`TlsServerConfig`](/docs/reference/tls/types/tlsserverconfig/) | Owns validated server provider configuration. |
| [`TlsChannel`](/docs/reference/tls/types/tlschannel/) | Owns an exclusive TCP transport and TLS session. |

The `Options` structures are values. Constructing one does not load credentials or verify a peer. Their `create()` factories validate configuration and return [`vix::Result`](/docs/reference/standard/types/result/) values. Authentication occurs during a client channel's handshake.

## Source code

- [TlsConfig.hpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp) declares the identity, option, and configuration types.
- [TlsChannel.hpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsChannel.hpp) declares the channel and its operations.

## Related documentation

- [TLS handshake and lifecycle](/docs/domains/tls/handshake-and-lifecycle/)
- [TLS security model](/docs/domains/tls/security-model/)
- [TLS API reference](/docs/reference/tls/)
