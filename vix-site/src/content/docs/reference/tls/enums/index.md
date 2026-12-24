# TLS enumerations

`<vix/tls/TlsConfig.hpp>` declares two public enumerations. They configure a client identity check and the protocol version range accepted by a client or server configuration. Neither enumeration performs a handshake by itself.

| Enumeration | Use |
| --- | --- |
| [`vix::tls::PeerIdentityKind`](/docs/reference/tls/enums/peeridentitykind/) | Selects DNS-name or numeric-IP certificate identity verification. |
| [`vix::tls::TlsVersion`](/docs/reference/tls/enums/tlsversion/) | Sets minimum and maximum permitted TLS protocol versions. |

For example, a client expecting an IP address certificate identity can select `PeerIdentityKind::ip_address`. It must also supply that address in [`TlsClientOptions::expected_peer`](/docs/reference/tls/types/tlsclientoptions/).

## Source code

- [TlsConfig.hpp, lines 17–27](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/TlsConfig.hpp#L17-L27) declares both enumerations.
- [TlsConfig.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/TlsConfig.cpp) validates identity choices and maps version bounds to the provider.

## Related documentation

- [TLS configuration and trust](/docs/domains/tls/configuration-and-trust/)
- [TLS API reference](/docs/reference/tls/)
