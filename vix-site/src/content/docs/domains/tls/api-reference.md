# API reference

The [TLS symbol reference](/docs/reference/tls/) covers every explicit public type, field, factory, operation, protocol version enumerator and `vix.tls` error identity in the three shipped headers. `TlsConfig.hpp` defines configuration and identity. `TlsChannel.hpp` defines exclusive transport association and secure I/O. `Errors.hpp` defines runtime identities. Internal OpenSSL and Network lease types are not public extension APIs.

| Concept | Reference |
| --- | --- |
| Client identity and trust | [`PeerIdentity`](/docs/reference/tls/types/peeridentity/), [`TlsClientOptions`](/docs/reference/tls/types/tlsclientoptions/), [`TlsClientConfig`](/docs/reference/tls/types/tlsclientconfig/) |
| Server certificate and key | [`TlsServerOptions`](/docs/reference/tls/types/tlsserveroptions/), [`TlsServerConfig`](/docs/reference/tls/types/tlsserverconfig/) |
| Protocol bounds | [`TlsVersion`](/docs/reference/tls/enums/tlsversion/) |
| Secure stream | [`TlsChannel`](/docs/reference/tls/types/tlschannel/) |
| Failures | [TLS error identities](/docs/reference/tls/errors/) |

The reference is pinned to the source revision shown on the [overview](/docs/domains/tls/). Use the version-matched SDK headers for the exact callable interface of a particular installation.

## Source code

- [TLS configuration declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp) — client and server options and context handles.
- [TLS channel declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsChannel.hpp) — transport association and secure stream operations.
- [Configuration implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp) — validation, trust loading, version bounds and OpenSSL context setup.
- [Channel implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/PrivateChannel.cpp) — handshake, I/O, cancellation and shutdown orchestration.
- [OpenSSL driver](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/OpenSslDriver.cpp) — provider calls and verification classification.

## Related documentation

- [TLS overview](/docs/domains/tls/)
- [TLS API reference](/docs/reference/tls/)
- [Network Domain](/docs/domains/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Diagnostics](/docs/diagnostics/)

## Specifications and external references

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/) — current TLS 1.3 specification; it supersedes RFC 8446 and RFC 5246.
- [Service identity in TLS, RFC 9525](https://www.rfc-editor.org/info/rfc9525/) — identity concepts; Vix exposes a narrower DNS/IP policy.
- [OpenSSL 3.5 documentation](https://docs.openssl.org/3.5/) — provider behavior. Vix exposes only the configuration documented here.
