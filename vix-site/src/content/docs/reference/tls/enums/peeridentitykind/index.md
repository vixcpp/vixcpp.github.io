# vix::tls::PeerIdentityKind

**Header:** `<vix/tls/TlsConfig.hpp>`

**Namespace:** `vix::tls`

Selects the kind of reference identity that a TLS client checks against the peer certificate. The enum value is stored in [`PeerIdentity::kind`](/docs/reference/tls/types/peeridentity/); it does not perform verification when constructed.

## Declaration

```cpp
enum class PeerIdentityKind
{
    dns_name,
    ip_address
};
```

| Enumerator | Meaning |
| --- | --- |
| `dns_name` | Treat `PeerIdentity::value` as a DNS reference name and configure the provider's DNS identity check. This is the default kind. |
| `ip_address` | Treat `PeerIdentity::value` as a numeric IPv4 or IPv6 reference address and configure the provider's IP identity check. |

### dns_name

Use this value when the certificate must match an expected DNS name.

### ip_address

Use this value when the certificate must match an expected numeric IP address.

[`TlsClientConfig::create()`](/docs/reference/tls/types/tlsclientconfig/) rejects an invalid DNS name, a nonnumeric IP value in IP mode, and values outside this enumeration. A valid reference identity is required; a network address, an SNI name, and the identity to verify have distinct roles. When DNS mode is selected and `server_name` is omitted, the implementation uses the expected DNS identity as its SNI name. Setting SNI alone does not select or replace certificate identity verification.

## Example

```cpp
vix::tls::PeerIdentity expected{
    vix::tls::PeerIdentityKind::ip_address,
    "127.0.0.1"
};

vix::tls::TlsClientOptions options;
options.expected_peer = expected;
```

The peer certificate must contain an IP address identity matching `127.0.0.1` for verification to succeed. Creating `options` does not contact a peer; verification occurs during the TLS handshake after a client configuration and channel have been created.

## Source code

- [TlsConfig.hpp, lines 23–32](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/TlsConfig.hpp#L23-L32) declares the enum and its containing structure.
- [TlsConfig.cpp, lines 117–158](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/TlsConfig.cpp#L117-L158) validates the choice and stores the expected identity.
- [OpenSslDriver.cpp, lines 112–127](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/OpenSslDriver.cpp#L112-L127) configures the provider's DNS or IP identity check.

## Related documentation

- [PeerIdentity](/docs/reference/tls/types/peeridentity/)
- [TlsClientOptions](/docs/reference/tls/types/tlsclientoptions/)
- [Certificates and identity](/docs/domains/tls/certificates-and-identity/)
