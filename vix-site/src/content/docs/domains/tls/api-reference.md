# API reference

The [TLS symbol reference](/docs/reference/tls/) covers every explicit public type, field, factory, operation, protocol version enumerator and `vix.tls` error identity in the three shipped headers. `TlsConfig.hpp` defines configuration and identity. `TlsChannel.hpp` defines exclusive transport association and secure I/O. `Errors.hpp` defines runtime identities. Internal OpenSSL and Network lease types are not public extension APIs.

| Concept | Reference |
| --- | --- |
| Client identity and trust | [`PeerIdentity`](/docs/reference/tls/types/peeridentity/), [`TlsClientOptions`](/docs/reference/tls/types/tlsclientoptions/), [`TlsClientConfig`](/docs/reference/tls/types/tlsclientconfig/) |
| Server certificate and key | [`TlsServerOptions`](/docs/reference/tls/types/tlsserveroptions/), [`TlsServerConfig`](/docs/reference/tls/types/tlsserverconfig/) |
| Protocol bounds | [`TlsVersion`](/docs/reference/tls/enums/tlsversion/) |
| Secure stream | [`TlsChannel`](/docs/reference/tls/types/tlschannel/) |
| Failures | [TLS error identities](/docs/reference/tls/errors/) |

These declarations describe Vix 3.0.2. Use the SDK headers corresponding to the version installed in your project.

## Source code

- [TlsChannel.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsChannel.hpp)

## Related documentation

- [Tls](/docs/reference/tls/)

## Specifications and external references

- [RFC 9846](https://www.rfc-editor.org/info/rfc9846/)
