# TLS API reference

This reference covers the public TLS declarations in `<vix/tls/TlsConfig.hpp>`, `<vix/tls/TlsChannel.hpp>`, and `<vix/tls/Errors.hpp>` at audited source revision `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. The installed CLI revision and provider version are recorded separately in the engineering report. Provider driver, context state, and Network transport lease types are internal implementation facilities.

- [Types](/docs/reference/tls/types/)
- [Enumerations](/docs/reference/tls/enums/)
- [Error identities](/docs/reference/tls/errors/)

The usual sequence is to create a client or server configuration, establish a Network TCP connection, transfer that connection into a [`TlsChannel`](/docs/reference/tls/types/tlschannel/), then complete a handshake before application data. A client configuration requires an expected peer identity and trust source. Channel creation alone does not authenticate the peer. The channel operation pages state buffer lifetime, completion, cancellation, and shutdown requirements.

## Source code

- [TlsConfig.hpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp) declares identity, version, options, and configuration types.
- [TlsChannel.hpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsChannel.hpp) declares channel creation and communication operations.
- [Errors.hpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/Errors.hpp) declares TLS runtime error identities.

## Related documentation

- [TLS overview](/docs/domains/tls/)
- [TLS security model](/docs/domains/tls/security-model/)
- [TLS configuration and trust](/docs/domains/tls/configuration-and-trust/)
- [Network API reference](/docs/reference/network/)
- [Standard API reference](/docs/reference/standard/)

## Specifications and external references

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/) specifies the protocol, but this reference does not imply complete feature coverage.
- [OpenSSL 3.5 documentation](https://docs.openssl.org/3.5/) describes the underlying provider family; the actual installed provider version is environment dependent.
