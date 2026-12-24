# vix::tls::TlsVersion

**Header:** `<vix/tls/TlsConfig.hpp>`

**Namespace:** `vix::tls`

Sets the permitted TLS protocol version range in [`TlsClientOptions`](/docs/reference/tls/types/tlsclientoptions/) or [`TlsServerOptions`](/docs/reference/tls/types/tlsserveroptions/). It does not report which version a particular connection negotiated.

## Declaration

```cpp
enum class TlsVersion
{
    tls_1_2,
    tls_1_3
};
```

| Enumerator | Meaning |
| --- | --- |
| `tls_1_2` | TLS 1.2 version bound. |
| `tls_1_3` | TLS 1.3 version bound. |

### tls_1_2

Allows TLS 1.2 when it lies within the configured minimum and maximum range.

### tls_1_3

Allows TLS 1.3 when it lies within the configured minimum and maximum range.

Both client and server options default to a minimum of `tls_1_2` and a maximum of `tls_1_3`. Configuration creation rejects a reversed range or an enum value that cannot be mapped to a supported provider version. A successful configuration still requires a compatible peer and successful handshake. The chosen range is a policy bound, not a promise that every version within it will negotiate with every peer or provider installation.

## Example

```cpp
vix::tls::TlsClientOptions options;
options.expected_peer = {
    vix::tls::PeerIdentityKind::dns_name,
    "peer.example"
};
options.minimum_version = vix::tls::TlsVersion::tls_1_3;
options.maximum_version = vix::tls::TlsVersion::tls_1_3;
```

This configuration requests TLS 1.3 only. `TlsClientConfig::create()` still needs usable trust roots, and the eventual handshake must authenticate `peer.example`.

## Source code

- [TlsConfig.hpp, lines 17–57](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsConfig.hpp#L17-L57) declares the values and option defaults.
- [TlsConfig.cpp, lines 75–95](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsConfig.cpp#L75-L95) validates and applies the bounds.

## Related documentation

- [TLS configuration and trust](/docs/domains/tls/configuration-and-trust/)
- [TlsClientConfig](/docs/reference/tls/types/tlsclientconfig/)
- [TlsServerConfig](/docs/reference/tls/types/tlsserverconfig/)

## Specifications and external references

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/) describes the current TLS 1.3 specification. This reference does not imply that Vix exposes every protocol feature.
- [TLS 1.2, RFC 5246](https://www.rfc-editor.org/info/rfc5246/) is the historical TLS 1.2 specification, obsoleted by RFC 9846. Vix still exposes TLS 1.2 as a negotiable bound.
